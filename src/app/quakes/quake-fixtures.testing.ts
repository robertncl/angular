import { Quake } from './earthquake.service';

/** A USGS GeoJSON feature, as the FDSN service sends it. */
export function feature(id: string, props: Record<string, unknown> = {}, coords: unknown[] = [127.54, -7.73, 132]) {
  return {
    type: 'Feature',
    id,
    properties: {
      mag: 5.2,
      place: '105 km NE of Lospalos, Timor Leste',
      time: Date.UTC(2026, 11, 3, 14, 22),
      url: `https://earthquake.usgs.gov/earthquakes/eventpage/${id}`,
      felt: null,
      alert: null,
      tsunami: 0,
      sig: 420,
      magType: 'mww',
      ...props
    },
    geometry: { type: 'Point', coordinates: coords }
  };
}

export function collection(...features: unknown[]) {
  return { type: 'FeatureCollection', metadata: { status: 200 }, features };
}

export function quake(id: string, overrides: Partial<Quake> = {}): Quake {
  return {
    id,
    mag: 5.2,
    magType: 'mww',
    place: '105 km NE of Lospalos, Timor Leste',
    time: Date.UTC(2026, 11, 3, 14, 22),
    lat: -7.73,
    lon: 127.54,
    depth: 132,
    sig: 420,
    alert: null,
    tsunami: false,
    felt: null,
    url: `https://earthquake.usgs.gov/earthquakes/eventpage/${id}`,
    ...overrides
  };
}
