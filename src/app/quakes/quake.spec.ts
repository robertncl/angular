import { depthClass, formatKm, formatMagnitude, isSignificant, markerRadius, relativeTime, sortQuakes, strongest } from './quake';
import { quake } from './quake-fixtures.testing';

describe('quake helpers', () => {
  it('splits depth at 70 and 300 km', () => {
    expect(depthClass(null)).toBeNull();
    expect(depthClass(10)).toBe('shallow');
    expect(depthClass(69.9)).toBe('shallow');
    expect(depthClass(70)).toBe('intermediate');
    expect(depthClass(299)).toBe('intermediate');
    expect(depthClass(300)).toBe('deep');
  });

  it('uses USGS’s significance bar', () => {
    expect(isSignificant(quake('a', { sig: 599 }))).toBe(false);
    expect(isSignificant(quake('a', { sig: 600 }))).toBe(true);
  });

  it('sizes circles by magnitude, within limits', () => {
    expect(markerRadius(null)).toBe(4);
    expect(markerRadius(4.5)).toBe(4.5);
    expect(markerRadius(7)).toBeGreaterThan(markerRadius(6));
    expect(markerRadius(9.5)).toBe(24);
  });

  it('formats magnitudes and depths in the reader’s locale', () => {
    expect(formatMagnitude(6, 'en-GB')).toBe('6.0');
    expect(formatMagnitude(6.84, 'id-ID')).toBe('6,8');
    expect(formatMagnitude(null, 'en-GB')).toBe('–');
    expect(formatKm(132.4, 'en-GB')).toBe('132');
    expect(formatKm(-1.2, 'en-GB')).toBe('0');
  });

  it('describes how long ago, in the largest sensible unit', () => {
    const now = Date.UTC(2026, 11, 5, 12);
    expect(relativeTime(now - 5 * 60_000, now, 'en-GB')).toBe('5 minutes ago');
    expect(relativeTime(now - 3 * 3_600_000, now, 'en-GB')).toBe('3 hours ago');
    expect(relativeTime(now - 2 * 86_400_000, now, 'en-GB')).toBe('2 days ago');
    expect(relativeTime(now - 8 * 365.25 * 86_400_000, now, 'en-GB')).toBe('8 years ago');
  });

  it('finds the strongest quake, the newest among equals', () => {
    const quakes = [quake('a', { mag: 6.1, time: 1 }), quake('b', { mag: 7, time: 2 }), quake('c', { mag: 7, time: 3 }), quake('d', { mag: null })];
    expect(strongest(quakes)?.id).toBe('c');
    expect(strongest([])).toBeNull();
  });

  it('sorts newest or strongest first', () => {
    const quakes = [quake('a', { mag: 5, time: 3 }), quake('b', { mag: 7, time: 1 }), quake('c', { mag: null, time: 2 })];
    expect(sortQuakes(quakes, 'newest').map(q => q.id)).toEqual(['a', 'c', 'b']);
    expect(sortQuakes(quakes, 'strongest').map(q => q.id)).toEqual(['b', 'a', 'c']);
  });
});
