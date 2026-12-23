import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, tap, throwError } from 'rxjs';

/**
 * The USGS ComCat catalogue through its FDSN event service: no key, CORS `*`,
 * GeoJSON out. https://earthquake.usgs.gov/fdsnws/event/1/
 */
export const USGS_EVENT_API = 'https://earthquake.usgs.gov/fdsnws/event/1/query';

/**
 * Southeast Asia: the Andaman Sea and Myanmar to New Guinea, Luzon Strait to
 * the Timor Sea. Indonesian Papua reaches 141°E.
 */
export const QUAKE_REGION = { minLatitude: -12, maxLatitude: 25, minLongitude: 90, maxLongitude: 141 } as const;

/**
 * USGS's own bar for its "significant earthquakes" feed: a 0–3000 score that
 * combines magnitude, felt reports and estimated impact.
 */
export const SIGNIFICANT = 600;

export type QuakePeriod = 'month' | 'year' | 'decade' | 'century';

export interface PeriodSpec {
  /** How far back; null means from `since`. */
  days: number | null;
  since?: string;
  /** Each span keeps to a few hundred events: smaller quakes for shorter spans. */
  minMagnitude: number;
}

export const PERIODS: Record<QuakePeriod, PeriodSpec> = {
  month: { days: 30, minMagnitude: 4.5 },
  year: { days: 365, minMagnitude: 5 },
  decade: { days: 3653, minMagnitude: 6 },
  century: { days: null, since: '1900-01-01', minMagnitude: 7 }
};

export const PERIOD_ORDER: readonly QuakePeriod[] = ['month', 'year', 'decade', 'century'];

export type PagerAlert = 'green' | 'yellow' | 'orange' | 'red';
const PAGER_ALERTS = new Set<string>(['green', 'yellow', 'orange', 'red']);

export interface Quake {
  /** ComCat event id, e.g. us6000ucij. */
  id: string;
  mag: number | null;
  magType: string | null;
  /** USGS's English description, e.g. "105 km NE of Lospalos, Timor Leste". */
  place: string | null;
  /** Epoch milliseconds, origin time. */
  time: number;
  lat: number;
  lon: number;
  /** Kilometres below the surface. */
  depth: number | null;
  sig: number;
  /** PAGER impact estimate, for larger events only. */
  alert: PagerAlert | null;
  /** USGS's ocean-region flag; not a statement that a tsunami happened. */
  tsunami: boolean;
  /** "Did You Feel It?" responses. */
  felt: number | null;
  /** The USGS event page, only ever on earthquake.usgs.gov. */
  url: string | null;
}

export type QuakeErrorCode = 'offline' | 'rate-limited' | 'api' | 'unexpected';

/** A failed fetch, classified so the page can explain it in the reader's language. */
export class QuakeError extends Error {
  constructor(
    readonly code: QuakeErrorCode,
    message: string,
    readonly detail?: string
  ) {
    super(message);
    this.name = 'QuakeError';
  }
}

/**
 * Give up on a stalled request, so the page shows its error and "try again"
 * instead of loading for ever. Longer than for air quality: USGS can take
 * several seconds over a century of events. Surfaces as `offline`.
 */
export const REQUEST_TIMEOUT_MS = 30 * 1000;

/** USGS serves these with a one-minute cache; a short page visit shouldn't refetch them. */
const CACHE_TTL_MS = 2 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

@Injectable({ providedIn: 'root' })
export class EarthquakeService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, { at: number; quakes: Quake[] }>();

  /** Events in the region for `period`, newest first. */
  getEvents(period: QuakePeriod, force = false, now = Date.now()): Observable<Quake[]> {
    const spec = PERIODS[period];
    return this.query(
      `events:${period}`,
      { starttime: startTime(spec, now), minmagnitude: String(spec.minMagnitude), orderby: 'time' },
      force,
      now
    );
  }

  /**
   * The most recent significant earthquake in the region, however long ago —
   * shown whatever span the page is set to.
   */
  getLatestSignificant(force = false, now = Date.now()): Observable<Quake | null> {
    return this.query('latest-significant', { starttime: '1900-01-01', minsig: String(SIGNIFICANT), orderby: 'time', limit: '1' }, force, now).pipe(
      map(quakes => quakes[0] ?? null)
    );
  }

  private query(key: string, extra: Record<string, string>, force: boolean, now: number): Observable<Quake[]> {
    const hit = this.cache.get(key);
    if (!force && hit && now - hit.at < CACHE_TTL_MS) return of(hit.quakes);

    const params = new HttpParams({
      fromObject: {
        format: 'geojson',
        eventtype: 'earthquake',
        minlatitude: String(QUAKE_REGION.minLatitude),
        maxlatitude: String(QUAKE_REGION.maxLatitude),
        minlongitude: String(QUAKE_REGION.minLongitude),
        maxlongitude: String(QUAKE_REGION.maxLongitude),
        ...extra
      }
    });
    return this.http.get<unknown>(USGS_EVENT_API, { params, timeout: REQUEST_TIMEOUT_MS }).pipe(
      map(body => parseQuakes(body)),
      tap(quakes => this.cache.set(key, { at: Date.now(), quakes })),
      catchError(err => throwError(() => toQuakeError(err)))
    );
  }
}

/**
 * The start of a span, rounded down to the hour so repeat visits share the
 * same URL (and USGS's cache) for a while.
 */
export function startTime(spec: PeriodSpec, now: number): string {
  if (spec.days == null) return spec.since ?? '1900-01-01';
  const start = Math.floor((now - spec.days * DAY_MS) / HOUR_MS) * HOUR_MS;
  return new Date(start).toISOString().slice(0, 19);
}

/**
 * GeoJSON features to quakes. Everything is checked, since it arrives over
 * the network: features without a time or a valid position are dropped,
 * strings are capped, and links must point at USGS.
 */
export function parseQuakes(body: unknown): Quake[] {
  const features = (body as { features?: unknown } | null)?.features;
  if (!Array.isArray(features)) throw new QuakeError('unexpected', 'Unexpected response from the earthquake service.');
  const quakes: Quake[] = [];
  for (const f of features) {
    const q = parseFeature(f);
    if (q) quakes.push(q);
  }
  return quakes.sort((a, b) => b.time - a.time);
}

function parseFeature(f: unknown): Quake | null {
  if (!f || typeof f !== 'object') return null;
  const { id, properties: p, geometry: g } = f as { id?: unknown; properties?: Record<string, unknown>; geometry?: { coordinates?: unknown } };
  const coords = g?.coordinates;
  if (typeof id !== 'string' || !id || !p || !Array.isArray(coords)) return null;
  const [lon, lat, depth] = coords;
  const time = num(p['time']);
  if (time == null || !isFiniteIn(lat, -90, 90) || !isFiniteIn(lon, -180, 180)) return null;
  const alert = typeof p['alert'] === 'string' && PAGER_ALERTS.has(p['alert']) ? (p['alert'] as PagerAlert) : null;
  return {
    id: id.slice(0, 64),
    mag: num(p['mag']),
    magType: text(p['magType'], 8),
    place: text(p['place'], 160),
    time,
    lat: lat as number,
    lon: lon as number,
    depth: num(depth),
    sig: num(p['sig']) ?? 0,
    alert,
    tsunami: p['tsunami'] === 1,
    felt: num(p['felt']),
    url: usgsUrl(p['url'])
  };
}

function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function isFiniteIn(v: unknown, min: number, max: number): boolean {
  return typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
}

function text(v: unknown, max: number): string | null {
  return typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null;
}

function usgsUrl(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  try {
    const url = new URL(v);
    return url.protocol === 'https:' && url.hostname === 'earthquake.usgs.gov' ? url.href : null;
  } catch {
    return null;
  }
}

function toQuakeError(err: unknown): QuakeError {
  if (err instanceof QuakeError) return err;
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return new QuakeError('offline', 'Could not reach the earthquake service.');
    if (err.status === 429) return new QuakeError('rate-limited', 'The earthquake service is rate-limiting requests.');
    // USGS answers errors in plain text; keep only a short, single-line reason.
    const detail = typeof err.error === 'string' ? err.error.split('\n').find(l => l.trim())?.trim().slice(0, 120) : undefined;
    const reason = detail || `HTTP ${err.status}`;
    return new QuakeError('api', `The earthquake service returned an error: ${reason}`, reason);
  }
  return new QuakeError('unexpected', err instanceof Error ? err.message : 'Unexpected error loading earthquake data.');
}
