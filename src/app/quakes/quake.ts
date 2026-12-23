import { numberFormat, relativeTimeFormat } from '../shared/intl';
import { Quake, SIGNIFICANT } from './earthquake.service';

export type DepthClass = 'shallow' | 'intermediate' | 'deep';

/** The usual seismological split: shallow quakes do the most damage at the surface. */
export function depthClass(depthKm: number | null): DepthClass | null {
  if (depthKm == null) return null;
  if (depthKm < 70) return 'shallow';
  if (depthKm < 300) return 'intermediate';
  return 'deep';
}

export function isSignificant(q: Quake): boolean {
  return q.sig >= SIGNIFICANT;
}

/**
 * Circle radius in pixels. Magnitude is logarithmic, so a linear step per
 * unit keeps an M7 clearly bigger than an M5 without an M8 swamping the map.
 */
export function markerRadius(mag: number | null): number {
  if (mag == null) return 4;
  return Math.max(4, Math.min(24, (mag - 3.5) * 4.5));
}

/** "6.8" — one decimal, as magnitudes are reported, in the reader's digits and separator. */
export function formatMagnitude(mag: number | null, locale: string): string {
  if (mag == null) return '–';
  return numberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(mag);
}

export function formatKm(km: number | null, locale: string): string {
  if (km == null) return '–';
  return numberFormat(locale, { maximumFractionDigits: 0 }).format(Math.max(0, km));
}

/** "2 days ago", "last month", "8 years ago", in the reader's language. */
export function relativeTime(time: number, now: number, locale: string): string {
  const rtf = relativeTimeFormat(locale);
  const seconds = (time - now) / 1000;
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['minute', 60],
    ['hour', 3600],
    ['day', 86400],
    ['month', 86400 * 30.44],
    ['year', 86400 * 365.25]
  ];
  let unit: Intl.RelativeTimeFormatUnit = 'minute';
  let size = 60;
  for (const [u, s] of steps) {
    if (Math.abs(seconds) >= s) {
      unit = u;
      size = s;
    }
  }
  return rtf.format(Math.round(seconds / size), unit);
}

/** The largest quake, the most recent first among equals. */
export function strongest(quakes: readonly Quake[]): Quake | null {
  let best: Quake | null = null;
  for (const q of quakes) {
    if (q.mag == null) continue;
    if (!best || q.mag > best.mag! || (q.mag === best.mag && q.time > best.time)) best = q;
  }
  return best;
}

export type QuakeSort = 'newest' | 'strongest';

export function sortQuakes(quakes: readonly Quake[], order: QuakeSort): Quake[] {
  const rows = [...quakes];
  if (order === 'strongest') return rows.sort((a, b) => (b.mag ?? -1) - (a.mag ?? -1) || b.time - a.time);
  return rows.sort((a, b) => b.time - a.time);
}
