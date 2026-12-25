/*
 * Regenerates public/basemap.svg, the maps' base layer.
 *
 *   node tools/build-basemap.mjs path/to/ne_50m_admin_0_countries.geojson
 *
 * Source: Natural Earth 1:50m countries (public domain, no attribution
 * required), https://www.naturalearthdata.com. The drawing is in Web Mercator
 * over BASEMAP_BOUNDS in src/app/shared/region-map.ts: change both together.
 */
import { readFileSync, statSync, writeFileSync } from 'node:fs';

const [west, east, south, north] = [78, 152, -24, 36];
const WIDTH = 3000;
/** Southeast Asia is drawn finer than its surroundings, which are only context. */
const TOLERANCE = { region: 2.5, around: 7 };
const REGION = new Set(['BN', 'KH', 'ID', 'LA', 'MY', 'MM', 'PH', 'SG', 'TH', 'TL', 'VN']);

const mercator = lat => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const top = mercator(north);
const scale = WIDTH / (east - west);
const HEIGHT = Math.round((top - mercator(south)) * scale);
const MARGIN = 20;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const project = ([lon, lat]) => [
  Math.round(clamp((lon - west) * scale, -MARGIN, WIDTH + MARGIN)),
  Math.round(clamp((top - mercator(clamp(lat, -70, 75))) * scale, -MARGIN, HEIGHT + MARGIN))
];

/** One ring as a relative path, or '' when it falls outside or simplifies away. */
function ringPath(ring, tolerance) {
  const points = [];
  for (const p of ring.map(project)) {
    const last = points.at(-1);
    if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > tolerance) points.push(p);
  }
  const outside = axis => limit => points.every(p => p[axis] <= -MARGIN) || points.every(p => p[axis] >= limit + MARGIN);
  if (points.length < 3 || outside(0)(WIDTH) || outside(1)(HEIGHT)) return '';
  let d = `M${points[0].join(' ')}l`;
  for (let i = 1; i < points.length; i++) {
    const [dx, dy] = [points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]];
    d += `${i > 1 && dx >= 0 ? ' ' : ''}${dx}${dy >= 0 ? ' ' : ''}${dy}`;
  }
  return `${d}z`;
}

const paths = { region: '', around: '' };
for (const { properties, geometry } of JSON.parse(readFileSync(process.argv[2], 'utf8')).features) {
  const iso = properties.ISO_A2_EH ?? properties.ISO_A2;
  const layer = REGION.has(iso) ? 'region' : 'around';
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  for (const ring of polygons.flat()) paths[layer] += ringPath(ring, TOLERANCE[layer]);
}

// Graphite 50 / 100 / 200 / 0: an <img> can't read the page's custom properties.
const out = new URL('../public/basemap.svg', import.meta.url);
writeFileSync(
  out,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">` +
    `<path fill="#F8F9FA" d="M0 0h${WIDTH}v${HEIGHT}H0z"/>` +
    `<g stroke-linejoin="round"><path fill="#F1F3F5" stroke="#E2E5E9" stroke-width="2" d="${paths.around}"/>` +
    `<path fill="#E2E5E9" stroke="#FFF" stroke-width="3" d="${paths.region}"/></g></svg>\n`
);
console.log(`public/basemap.svg ${WIDTH}×${HEIGHT}, ${Math.round(statSync(out).size / 1024)} kB`);
