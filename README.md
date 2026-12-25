# Haze Watch

[![Build, Dockerize, and Deploy](https://github.com/robertncl/angular/actions/workflows/build.yaml/badge.svg)](https://github.com/robertncl/angular/actions/workflows/build.yaml)

Tracks haze across Southeast Asia: modelled US AQI, PM2.5 and haze thickness for 39 cities, with a map, a 6-day
hourly chart (2 days back, 4 ahead), a daily outlook and health advice. The same Angular build ships as a website
(nginx in Docker) and as an Android app (Capacitor).

A second page, **Earthquakes** (`/earthquakes`), maps the region's earthquake history from the USGS catalogue: the
latest significant quake is marked with a target on its epicentre and leads the page, and every event in the chosen
period is a circle sized by magnitude and coloured by depth, with details (PAGER impact estimate, ocean-region flag,
felt reports) and links to the national agencies.

Cities are weighted toward the region's recurring burning areas: Riau, Jambi and South Sumatra and Kalimantan
(roughly July–October), and northern Thailand, Laos and Myanmar (roughly February–April).

## Data

| What | Source | Notes |
| --- | --- | --- |
| Air quality | [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) (CAMS global model, ~45 km grid) | Free, no key, CORS-enabled, so the browser calls it directly. Free tier is for non-commercial use; attribution (CC BY 4.0) is in the page footer. |
| 4-day peaks | Open-Meteo Air Quality API | One extra request for the cities table, on wide windows only. Optional: without it the column shows dashes. |
| Wind | [Open-Meteo Forecast API](https://open-meteo.com/en/docs) | Optional: if it fails, the page still loads without wind. |
| Earthquakes | [USGS ComCat via the FDSN event service](https://earthquake.usgs.gov/fdsnws/event/1/) | Public domain, no key, CORS-enabled. Region: 12°S–25°N, 90–141°E. Each period keeps to a few hundred events: M4.5+ for 30 days, M5+ for a year, M6+ for 10 years, M7+ since 1900. "Significant" is USGS's own `sig` ≥ 600. |
| Base map | [Natural Earth](https://www.naturalearthdata.com/) 1:50m countries | Public domain. Drawn once into `public/basemap.svg` (about 15 kB gzipped) by `tools/build-basemap.mjs`, so the maps make no third-party requests. |

These are **model estimates**, not station readings. The US AQI uses 24-hour averages for particulates, so it lags the
hourly PM2.5 figure. National indices (Singapore PSI, Malaysia API, Indonesia ISPU, Thailand AQI) are calculated
differently. The page links to the official sources.

Open-Meteo's current values step on the UTC hour, so the page fetches 1–3 minutes after each hour turns (spread so
open tabs don't all call at once), catches up as soon as a hidden tab or backgrounded app is visible again, backs off
on errors (1, 2, 4 … 15 minutes) and retries at once when the browser comes back online. A selected city is kept in
the URL (`/?city=pekanbaru`) and remembered in `localStorage`.

The earthquake page refreshes every 5 minutes while visible (USGS caches responses for a minute), and keeps its
period and selected event in the URL (`/earthquakes?period=decade&event=us6000ucij`). The page is a record, not a
warning service; it says so and points to BMKG, PHIVOLCS, MetMalaysia and TMD. The table starts with 10 events and a
phone's list with 50, and "show more" adds 50; the map and counts always cover every match.

## Code map

```
src/app/haze/
  cities.ts                  city list (ids double as ?city= values)
  aqi.ts                     US AQI bands, advice, formatting, daily summaries
  air-quality.service.ts     Open-Meteo calls; validates every number from the API
  haze-dashboard.component   the page: overview, map, detail, city list
  haze-map.component         Leaflet map, lazy-loaded with @defer
  aqi-chart.component        SVG hourly chart, sized in real pixels
src/app/quakes/
  earthquake.service.ts      USGS calls; validates every feature, only keeps usgs.gov links
  quake.ts                   depth classes, marker sizes, formatting, sorting
  quake-page.component       the page: latest significant quake, map, detail, event list
  quake-map.component        epicentre circles and the latest-significant target
src/app/shared/
  navigation.ts              two pages without @angular/router: the path picks the page
  site-header.component      sticky top bar: brand, section nav, language picker; back link on phones' detail screens
  tab-bar.component          phones' section nav, at the bottom of the screen
  view-tabs.component        List | Map tabs on phones
  viewport.ts                whether the window is phone-sized (under 640px)
  detail-screen.ts           phones' detail screens: history, scroll position and focus
  region-map.ts / .css       Leaflet setup and chrome shared by both maps
  page.css                   page frame, map/detail/table layout, phone screens, about, footer
src/app/i18n/
  i18n.ts                    language detection, lazy loading, the t() signal
  messages/                  one file per language; en.ts defines the shape
```

The app is zoneless (`provideZonelessChangeDetection`): signals drive change detection, and `zone.js` isn't installed.
There's no router: `Navigation` maps the path to a page and uses `Location` for history, and the earthquake page is
its own lazy chunk (`@defer`). nginx and the Capacitor WebView both serve `index.html` for unknown paths, so
`/earthquakes` works on reload and as a shared link.

Under 640px each page is a list with a map tab, and a city or earthquake opens as a screen of its own with a history
entry, so the system Back gesture returns to the list where the reader left it. Wider windows show the map and the
detail side by side above a table.

## Languages

English, 简体中文, 繁體中文, Bahasa Indonesia, Bahasa Melayu, ไทย, Tiếng Việt and Filipino: the languages of the countries
most affected by the region's haze, plus Traditional Chinese for Taiwan, Hong Kong and Chinese readers who use it.
Chinese is matched by script: `zh-TW`, `zh-HK`, `zh-MO` and `zh-Hant` browsers get Traditional (in Taiwan usage, with
the Ministry of Environment's AQI terms); other Chinese settings get Simplified. The page picks the reader's browser
language on first visit, remembers a choice made in the top-bar picker, and switches in place without a reload.

Strings live in `src/app/i18n/messages/`. `en.ts` is the source and defines the `Messages` type, so a translation that
misses a key or a parameter doesn't compile. Strings that take values are functions, which leaves word order and
plurals to each language. English ships in the main bundle; each other language is its own lazy chunk (about 3 kB
compressed), loaded by an app initializer before first render so there's no flash of English (for at most 3 seconds: on a
stalled connection the page starts in English and switches when the translation arrives). Dates and numbers use
the language's locale (`8,4` and `1.466` in Indonesian). City names are translated where the script differs (both Chinese
scripts, Thai) or a common exonym exists (Vietnamese); untranslated names fall back to English.

To add a language: copy `en.ts`, translate it, and add it to `LANGUAGES` and `LOADERS` in `src/app/i18n/i18n.ts`.
Translations were written without native-speaker review; health advice in particular should be checked before
relying on it.

## Design

The UI follows **ACME design system v6.0.1** (Graphite base, ink primary, Blue interaction), from
[robertncl/DLS](https://github.com/robertncl/DLS) at `42d7348`. The tokens are custom properties in
`src/acme/tokens.css`, the app's single token source; `src/styles.css` holds the base styles and shared controls
(`.button`, `.field`, `.alert`, `.card`, `.table`, `.list`, `.facts`, `.badge`, `.link-button`, the `.heading-*` scale).
Components use semantic tokens (`--acme-color-*`), never raw hex. Controls grow to 44px or more on touch screens. The
pages are light-only.

Every colour has one job. Ink (`--acme-color-primary`) fills the one primary button per view; Blue means interactive
(links, the focus ring) or selected (a city, an earthquake, the chart's forecast peak); Green, Amber, Red and Blue report status in
alerts; Signal Red signs the ACME wordmark. Everything else is Graphite. Cards are bordered with a soft shadow and
never nested; recessed bands (table headers, card footers, the footer) use `--acme-color-surface`.

US AQI bands use a data-colour extension in `src/acme/aqi.css`, `--acme-color-aqi-<band>` with `-ink` pairs: a lightness ramp from Good
(green-50) through amber and red to Hazardous (graphite-950). Every AQI fill has a 1px `--acme-color-border-strong`
edge, because Good is nearly white, and every fill also prints its number and label. Map pins and phone list rows are
clickable and can hold red: that red is data, not a control style. Selection is always the Blue ring or tint.

Type is Inter (400/500/600/700), self-hosted from `src/acme/fonts/` (SIL OFL), with Fontsource's Vietnamese subset
loaded only for Vietnamese text. Chinese and Thai fall back to system faces.

## Development

```bash
npm ci
npm start          # http://localhost:4200
npm run build      # dist/angular/browser
npm test           # Vitest in Chromium (first time: npx playwright install chromium)
```

### Docker (production web)

```bash
docker build -t haze-watch .
docker run -p 8080:8080 haze-watch
```

nginx serves the bundle as an unprivileged user, with security headers from `security-headers.conf`.

### Android

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug    # needs JDK 21 and the Android SDK
```

## Content Security Policy

The policy lives in two places that must stay in sync: the `<meta>` tag in `src/index.html` (used by the Capacitor
WebView and any static host) and `security-headers.conf` (nginx, which adds `frame-ancestors`). The page has no inline
scripts. For the same reason critical-CSS inlining is turned off in `angular.json`: it injects an inline script to load
the stylesheet, and `script-src 'self'` blocks it. Fonts are self-hosted, so `font-src` is `'self'`. If you add a
third-party origin, add it to both policies. The base map is a local file, so `img-src` needs no map host.
