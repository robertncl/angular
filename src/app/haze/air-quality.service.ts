import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, combineLatest, map, of, startWith, tap, throwError } from 'rxjs';

import { OutlookPoint } from './aqi';
import { City } from './cities';

/**
 * Open-Meteo serves CAMS (Copernicus Atmosphere Monitoring Service) model
 * output with no API key and `Access-Control-Allow-Origin: *`, so the browser
 * and the Capacitor WebView can call it directly — no proxy needed.
 * https://open-meteo.com/en/docs/air-quality-api
 */
export const AIR_QUALITY_API = 'https://air-quality-api.open-meteo.com/v1/air-quality';
export const WEATHER_API = 'https://api.open-meteo.com/v1/forecast';

const CURRENT_AIR = [
  'us_aqi',
  'pm2_5',
  'pm10',
  'carbon_monoxide',
  'nitrogen_dioxide',
  'ozone',
  'aerosol_optical_depth'
] as const;

/**
 * Give up on a stalled request. Without this a connection that never answers
 * (captive portals, flaky mobile data) never errors either, so the page would
 * neither retry nor accept a manual refresh. Surfaces as `offline`.
 */
export const REQUEST_TIMEOUT_MS = 20 * 1000;
/** Longest API-supplied error reason to show. */
const MAX_DETAIL = 120;

const OUTLOOK_TTL_MS = 15 * 60 * 1000;
export const HOUR_MS = 60 * 60 * 1000;

/**
 * The first UTC hour boundary after `epochMs`. Open-Meteo's `current` values
 * step on UTC hours for every city here (Yangon's UTC+6:30 included), so
 * this is when new readings appear.
 */
export function nextHourBoundary(epochMs: number): number {
  return Math.floor(epochMs / HOUR_MS) * HOUR_MS + HOUR_MS;
}

export interface CityReading {
  city: City;
  /** Epoch milliseconds of the model hour the values describe. */
  time: number;
  /** IANA zone of the city, for showing times in local terms. */
  timeZone: string;
  usAqi: number | null;
  /** µg/m³ */
  pm25: number | null;
  pm10: number | null;
  carbonMonoxide: number | null;
  nitrogenDioxide: number | null;
  ozone: number | null;
  aerosolOpticalDepth: number | null;
  /** km/h */
  windSpeed: number | null;
  /** Bearing the wind blows from, in degrees. */
  windFrom: number | null;
}

export interface CityOutlook {
  cityId: string;
  timeZone: string;
  points: OutlookPoint[];
}

/** The subset of an Open-Meteo location object this app reads. */
interface OmLocation {
  timezone?: string;
  current?: Record<string, unknown>;
  hourly?: Record<string, unknown>;
}

export type AirQualityErrorCode = 'offline' | 'rate-limited' | 'api' | 'unexpected';

/**
 * A failed fetch, classified so the page can explain it in the reader's
 * language. `message` stays English for logs; `detail` is the API's own
 * reason, when it gave one.
 */
export class AirQualityError extends Error {
  constructor(
    readonly code: AirQualityErrorCode,
    message: string,
    readonly detail?: string
  ) {
    super(message);
    this.name = 'AirQualityError';
  }
}

@Injectable({ providedIn: 'root' })
export class AirQualityService {
  private readonly http = inject(HttpClient);
  private readonly outlookCache = new Map<string, { expiresAt: number; outlook: CityOutlook }>();

  /**
   * Latest model hour for every city, in one request per API: Open-Meteo
   * accepts comma-separated coordinates and returns an array in the same order.
   * Wind is a nice-to-have: both requests go out together, but readings are
   * emitted as soon as air quality arrives and again once wind fills in. A
   * wind failure degrades to nulls instead of failing the snapshot.
   */
  getCurrent(cities: readonly City[]): Observable<CityReading[]> {
    const latitude = cities.map(c => c.lat).join(',');
    const longitude = cities.map(c => c.lon).join(',');

    const air$ = this.http.get<OmLocation | OmLocation[]>(AIR_QUALITY_API, {
      params: { latitude, longitude, current: CURRENT_AIR.join(','), timezone: 'auto', timeformat: 'unixtime' },
      timeout: REQUEST_TIMEOUT_MS
    });
    const wind$ = this.http
      .get<OmLocation | OmLocation[]>(WEATHER_API, {
        params: {
          latitude,
          longitude,
          current: 'wind_speed_10m,wind_direction_10m',
          wind_speed_unit: 'kmh',
          timezone: 'auto',
          timeformat: 'unixtime'
        },
        timeout: REQUEST_TIMEOUT_MS
      })
      // `undefined` = still pending, `null` = failed; both render without wind.
      .pipe(
        catchError(() => of(null)),
        startWith(undefined)
      );

    return combineLatest([air$, wind$]).pipe(
      map(([airRes, windRes]) => {
        const air = asList(airRes);
        if (air.length !== cities.length) throw new AirQualityError('unexpected', 'Unexpected response from the air-quality service.');
        const wind = windRes ? asList(windRes) : [];
        return cities.map((city, i) => toReading(city, air[i], wind.length === cities.length ? wind[i] : undefined));
      }),
      catchError(err => throwError(() => toAirQualityError(err)))
    );
  }

  /**
   * Each city's highest US AQI over the next four days, in one request, keyed
   * by city id. Null where the model has no values.
   */
  getForecastPeaks(cities: readonly City[]): Observable<ReadonlyMap<string, number | null>> {
    return this.http
      .get<OmLocation | OmLocation[]>(AIR_QUALITY_API, {
        params: {
          latitude: cities.map(c => c.lat).join(','),
          longitude: cities.map(c => c.lon).join(','),
          hourly: 'us_aqi',
          forecast_hours: 96,
          timezone: 'auto',
          timeformat: 'unixtime'
        },
        timeout: REQUEST_TIMEOUT_MS
      })
      .pipe(
        map(res => {
          const list = asList(res);
          if (list.length !== cities.length) throw new AirQualityError('unexpected', 'Unexpected response from the air-quality service.');
          return new Map(
            cities.map((city, i) => {
              const aqi = list[i].hourly?.['us_aqi'];
              const values = (Array.isArray(aqi) ? aqi : []).map(num).filter(v => v != null);
              return [city.id, values.length ? Math.max(...values) : null] as const;
            })
          );
        }),
        catchError(err => throwError(() => toAirQualityError(err)))
      );
  }

  /**
   * Two days of history plus the four-day forecast, hourly. Cached so
   * flicking between cities doesn't refetch, but never across an hour
   * boundary, where the model hour and the history/forecast split move on.
   * `force` bypasses the cache.
   */
  getOutlook(city: City, force = false): Observable<CityOutlook> {
    const cached = this.outlookCache.get(city.id);
    if (!force && cached && Date.now() < cached.expiresAt) return of(cached.outlook);

    return this.http
      .get<OmLocation>(AIR_QUALITY_API, {
        params: {
          latitude: city.lat,
          longitude: city.lon,
          hourly: 'us_aqi,pm2_5',
          past_days: 2,
          forecast_days: 4,
          timezone: 'auto',
          timeformat: 'unixtime'
        },
        timeout: REQUEST_TIMEOUT_MS
      })
      .pipe(
        map(res => toOutlook(city, res)),
        tap(outlook => {
          const now = Date.now();
          this.outlookCache.set(city.id, { expiresAt: Math.min(now + OUTLOOK_TTL_MS, nextHourBoundary(now)), outlook });
        }),
        catchError(err => throwError(() => toAirQualityError(err)))
      );
  }
}

function asList(res: OmLocation | OmLocation[] | null | undefined): OmLocation[] {
  if (Array.isArray(res)) return res;
  return res ? [res] : [];
}

function toReading(city: City, air: OmLocation, wind: OmLocation | undefined): CityReading {
  const cur = air.current ?? {};
  const w = wind?.current ?? {};
  const time = num(cur['time']);
  return {
    city,
    time: time == null ? Date.now() : time * 1000,
    timeZone: typeof air.timezone === 'string' ? air.timezone : 'UTC',
    usAqi: num(cur['us_aqi']),
    pm25: num(cur['pm2_5']),
    pm10: num(cur['pm10']),
    carbonMonoxide: num(cur['carbon_monoxide']),
    nitrogenDioxide: num(cur['nitrogen_dioxide']),
    ozone: num(cur['ozone']),
    aerosolOpticalDepth: num(cur['aerosol_optical_depth']),
    windSpeed: num(w['wind_speed_10m']),
    windFrom: num(w['wind_direction_10m'])
  };
}

function toOutlook(city: City, res: OmLocation): CityOutlook {
  const hourly = res.hourly ?? {};
  const times = Array.isArray(hourly['time']) ? (hourly['time'] as unknown[]) : [];
  const aqi = Array.isArray(hourly['us_aqi']) ? (hourly['us_aqi'] as unknown[]) : [];
  const pm25 = Array.isArray(hourly['pm2_5']) ? (hourly['pm2_5'] as unknown[]) : [];
  const points: OutlookPoint[] = [];
  times.forEach((t, i) => {
    const seconds = num(t);
    if (seconds == null) return;
    points.push({ time: seconds * 1000, usAqi: num(aqi[i]), pm25: num(pm25[i]) });
  });
  return { cityId: city.id, timeZone: typeof res.timezone === 'string' ? res.timezone : 'UTC', points };
}

/** API payloads are untrusted: only finite numbers get through. */
function num(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function toAirQualityError(err: unknown): AirQualityError {
  if (err instanceof AirQualityError) return err;
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return new AirQualityError('offline', 'Could not reach the air-quality service.');
    if (err.status === 429) return new AirQualityError('rate-limited', 'The air-quality service is rate-limiting requests.');
    const reason = (err.error as { reason?: unknown } | null)?.reason;
    const detail = typeof reason === 'string' ? reason.slice(0, MAX_DETAIL) : `HTTP ${err.status}`;
    return new AirQualityError('api', `The air-quality service returned an error: ${detail}`, detail);
  }
  return new AirQualityError('unexpected', err instanceof Error ? err.message : 'Unexpected error loading air-quality data.');
}
