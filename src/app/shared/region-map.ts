import { DestroyRef } from '@angular/core';
import * as L from 'leaflet';

/**
 * The base layer: Natural Earth 1:50m land (public domain) in plain greys, so
 * the only colour on a map is its data. Drawn by tools/build-basemap.mjs in
 * Web Mercator over these bounds; change both together.
 */
export const BASEMAP_URL = 'basemap.svg';
const BASEMAP_BOUNDS: L.LatLngBoundsLiteral = [
  [-24, 78],
  [36, 152]
];
/** Past this the 1:50m coastline looks crude. */
const MAX_ZOOM = 8;

export interface RegionMap {
  map: L.Map;
  /** The map's name for its base layer, translated ("Base map: Natural Earth"). */
  setCreditLead(lead: string): void;
}

export interface RegionMapOptions {
  /** False for a still picture: no panning, zooming or controls. */
  interactive?: boolean;
}

/**
 * A Leaflet map of Southeast Asia on the grey base map, shared by the haze and
 * earthquake maps: `bounds` fits any width exactly and is as far out as it
 * goes, no scroll-wheel hijacking, reduced motion respected, and a refit when
 * the width changes until the user moves the map themselves. Torn down with
 * `destroyRef`.
 */
export function createRegionMap(
  container: HTMLElement,
  bounds: L.LatLngBoundsExpression,
  destroyRef: DestroyRef,
  { interactive = true }: RegionMapOptions = {}
): RegionMap {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const map = L.map(container, {
    zoomControl: false,
    dragging: interactive,
    touchZoom: interactive,
    doubleClickZoom: interactive,
    boxZoom: interactive,
    keyboard: interactive,
    attributionControl: true,
    // Any fractional zoom, so the region fits every width exactly; the +/-
    // buttons still step one level at a time.
    zoomSnap: 0,
    zoomDelta: 1,
    // Don't hijack page scrolling; zoom with the buttons, keyboard or a pinch.
    scrollWheelZoom: false,
    maxZoom: MAX_ZOOM,
    maxBounds: BASEMAP_BOUNDS,
    maxBoundsViscosity: 1,
    zoomAnimation: !reduceMotion,
    fadeAnimation: !reduceMotion,
    markerZoomAnimation: !reduceMotion
  });
  map.attributionControl.setPrefix(false);
  // Over open sea, where they don't cover cities or epicentres.
  map.attributionControl.setPosition('bottomleft');
  if (interactive) L.control.zoom({ position: 'topright' }).addTo(map);
  // Resolved against <base href>, like every other asset.
  L.imageOverlay(new URL(BASEMAP_URL, document.baseURI).href, BASEMAP_BOUNDS, { className: 'region-map__base' }).addTo(map);

  // The fitted zoom is also the furthest out the map goes: beyond it there's
  // only the edge of the base map.
  const fit = () => {
    map.setMinZoom(0);
    map.fitBounds(bounds, { animate: false });
    map.setMinZoom(map.getZoom());
  };
  fit();

  // Keep the whole region in view when the width changes (rotation, a
  // resized window), until the user pans or zooms for themselves. Height-only
  // changes just resize: refitting on them would re-zoom the map whenever a
  // mobile address bar slides away mid-scroll. Width 0 means a hidden screen.
  let userMoved = false;
  let fittedWidth = container.clientWidth;
  const markUserMoved = () => (userMoved = true);
  if (interactive) {
    for (const type of ['pointerdown', 'wheel', 'keydown'] as const) container.addEventListener(type, markUserMoved, { passive: true });
  }
  const resize = new ResizeObserver(() => {
    const width = container.clientWidth;
    if (!width) return;
    map.invalidateSize();
    if (width === fittedWidth) return;
    if (!userMoved) {
      fittedWidth = width;
      fit();
    } else {
      map.setMinZoom(Math.min(map.getZoom(), map.getBoundsZoom(bounds)));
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
      const next = `${lead}: Natural Earth`;
      // Static strings only (messages and the name above), never API data.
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

/** Rounds of nudging; crowded groups settle well before this. */
const SPREAD_ROUNDS = 200;

/**
 * Nudge points apart until no two are closer than `gap`, moving each as little
 * as possible. Points already clear of the others stay exactly where they are.
 */
export function spreadPoints(points: readonly { x: number; y: number }[], gap: number): { x: number; y: number }[] {
  const out = points.map(p => ({ x: p.x, y: p.y }));
  for (let round = 0; round < SPREAD_ROUNDS; round++) {
    let moved = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i];
        const b = out[j];
        let dx = b.x - a.x;
        const dy = b.y - a.y;
        let distance = Math.hypot(dx, dy);
        if (distance >= gap - 0.01) continue;
        // On top of each other: any direction will do.
        if (distance < 0.01) distance = dx = 0.01;
        const push = (gap - distance) / 2 / distance;
        a.x -= dx * push;
        a.y -= dy * push;
        b.x += dx * push;
        b.y += dy * push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return out;
}
