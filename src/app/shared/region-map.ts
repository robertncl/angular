import { DestroyRef } from '@angular/core';
import * as L from 'leaflet';

/**
 * OpenStreetMap's standard tiles: no key, but the usage policy applies —
 * visible attribution, a Referer from web pages (so keep Referrer-Policy at
 * strict-origin-when-cross-origin or looser) and no bulk downloading.
 * https://operations.osmfoundation.org/policies/tiles/
 * For heavy traffic, switch this URL to a hosted provider and update img-src
 * in the CSP (src/index.html and security-headers.conf).
 */
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
/** The licence line itself; the lead-in word ("Base map") is translated. */
const OSM_CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Panning stops a little past the region in every direction. */
const MAX_BOUNDS: L.LatLngBoundsExpression = [
  [-25, 75],
  [38, 150]
];
const FIT_PADDING: L.PointExpression = [12, 12];

export interface RegionMap {
  map: L.Map;
  /** Swap the attribution's translated lead-in ("Base map: © OpenStreetMap…"). */
  setCreditLead(lead: string): void;
}

/**
 * A Leaflet map of Southeast Asia on the greyscale OSM base, shared by the
 * haze and earthquake maps: fractional zoom so `bounds` fits any width
 * exactly, no scroll-wheel hijacking, reduced motion respected, and a refit
 * when the width changes until the user moves the map themselves. Torn down
 * with `destroyRef`.
 */
export function createRegionMap(container: HTMLElement, bounds: L.LatLngBoundsExpression, destroyRef: DestroyRef): RegionMap {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const map = L.map(container, {
    zoomControl: true,
    attributionControl: true,
    // Fractional zoom lets the whole region fit any screen width exactly;
    // the +/- buttons still step one level at a time.
    zoomSnap: 0.25,
    zoomDelta: 1,
    // Don't hijack page scrolling; zoom with the buttons, keyboard or a pinch.
    scrollWheelZoom: false,
    minZoom: 3,
    maxZoom: 11,
    maxBounds: MAX_BOUNDS,
    maxBoundsViscosity: 0.8,
    zoomAnimation: !reduceMotion,
    fadeAnimation: !reduceMotion,
    markerZoomAnimation: !reduceMotion
  });
  map.attributionControl.setPrefix(false);
  L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(map);
  map.fitBounds(bounds, { padding: FIT_PADDING });

  // Keep the whole region in view when the width changes (rotation, a
  // resized window), until the user pans or zooms for themselves. Height-only
  // changes just resize: refitting on them would re-zoom the map whenever a
  // mobile address bar slides away mid-scroll.
  let userMoved = false;
  let fittedWidth = container.clientWidth;
  const markUserMoved = () => (userMoved = true);
  for (const type of ['pointerdown', 'wheel', 'keydown'] as const) container.addEventListener(type, markUserMoved, { passive: true });
  const resize = new ResizeObserver(() => {
    map.invalidateSize();
    const width = container.clientWidth;
    if (!userMoved && width !== fittedWidth) {
      fittedWidth = width;
      map.fitBounds(bounds, { padding: FIT_PADDING, animate: false });
    }
  });
  resize.observe(container);

  destroyRef.onDestroy(() => {
    resize.disconnect();
    map.remove();
  });

  let credit = '';
  return {
    map,
    setCreditLead(lead: string) {
      const next = `${lead}: ${OSM_CREDIT}`;
      // Static strings only (messages and the constant above), never API data.
      map.attributionControl.removeAttribution(credit).addAttribution(next);
      credit = next;
    }
  };
}

/** Pan just enough to bring `latLng` into view, without animation for reduced motion. */
export function revealOnMap(map: L.Map, latLng: L.LatLngExpression): void {
  const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  map.panInside(latLng, { padding: [48, 48], animate });
}
