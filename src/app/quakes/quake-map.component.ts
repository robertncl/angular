import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild
} from '@angular/core';
import * as L from 'leaflet';

import { I18n } from '../i18n/i18n';
import { dateFormat } from '../shared/intl';
import { RegionMap, createRegionMap, revealOnMap } from '../shared/region-map';
import { Quake } from './earthquake.service';
import { depthClass, formatKm, formatMagnitude, markerRadius } from './quake';

/** Myanmar and the Andaman Sea to Indonesian Papua. */
const QUAKE_BOUNDS: L.LatLngBoundsExpression = [
  [-12, 90],
  [25, 141]
];
/** Narrower than this, in px, the map is a phone's: circles draw at 70%. */
const COMPACT_WIDTH = 480;
const COMPACT_SCALE = 0.7;
/** A tap or click this close to a small circle, in px, still counts as on it. */
const HIT_RADIUS = 16;

/** SVG namespace, for the epicentre mark built as DOM. */
const SVG_NS = 'http://www.w3.org/2000/svg';

@Component({
  selector: 'app-quake-map',
  template: `<div #mapEl class="region-map quake-map" role="group" [attr.aria-label]="t().quakes.mapLabel"></div>`,
  styleUrls: ['../shared/region-map.css', './quake-map.component.css'],
  // Leaflet builds its marker and tooltip DOM outside Angular's template, so
  // emulated encapsulation can't reach it; rules are scoped under .quake-map.
  encapsulation: ViewEncapsulation.None,
  host: { class: 'quake-map-host' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuakeMapComponent {
  readonly quakes = input.required<readonly Quake[]>();
  /** The latest significant quake: marked with a target whatever the filters. */
  readonly latest = input<Quake | null>(null);
  readonly selectedId = input<string | null>(null);
  /** A still picture of one epicentre, for the phone's detail screen. */
  readonly locator = input(false);
  readonly quakeSelected = output<string>();

  private readonly mapEl = viewChild.required<ElementRef<HTMLElement>>('mapEl');
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  private readonly ready = signal(false);

  /**
   * The inputs as far as the map is concerned. The page polls every few
   * minutes and usually gets the same events back as new objects; treating
   * those as equal avoids redrawing hundreds of circles, closing an open
   * tooltip and panning back to the selection. The latest significant quake
   * is on the map whatever the filters.
   */
  private readonly drawnQuakes = computed(
    () => {
      const quakes = this.quakes();
      const latest = this.latest();
      return latest && !quakes.some(q => q.id === latest.id) ? [...quakes, latest] : quakes;
    },
    { equal: sameQuakes }
  );
  private readonly drawnLatest = computed(() => this.latest(), { equal: sameQuake });

  private region?: RegionMap;
  private dotLayer?: L.LayerGroup;
  private latestLayer?: L.LayerGroup;
  private ringLayer?: L.LayerGroup;
  private readonly dots = new Map<string, L.CircleMarker>();

  constructor() {
    afterNextRender(() => this.initMap());

    effect(() => {
      const quakes = this.drawnQuakes();
      if (!this.ready()) return;
      this.renderDots(quakes);
      // Untracked: re-apply the highlight without redrawing on a new selection.
      untracked(() => this.highlight(this.selectedId(), false));
    });

    effect(() => {
      const latest = this.drawnLatest();
      if (this.ready()) this.renderLatest(latest);
    });

    effect(() => {
      const id = this.selectedId();
      if (this.ready()) this.highlight(id, true);
    });

    effect(() => {
      const lead = this.t().mapAttribution;
      if (this.ready()) this.region?.setCreditLead(lead);
    });
  }

  private initMap(): void {
    this.region = createRegionMap(this.mapEl().nativeElement, QUAKE_BOUNDS, this.destroyRef, { interactive: !this.locator() });
    // SVG circles: crisp at any zoom, and each one takes a CSS class.
    this.dotLayer = L.layerGroup().addTo(this.region.map);
    this.ringLayer = L.layerGroup().addTo(this.region.map);
    this.latestLayer = L.layerGroup().addTo(this.region.map);
    if (!this.locator()) this.region.map.on('click', e => this.selectNearest(e.containerPoint));
    this.ready.set(true);
  }

  private renderDots(quakes: readonly Quake[]): void {
    this.dotLayer?.clearLayers();
    this.dots.clear();

    // Tooltips are passed as functions: Leaflet builds each one when it opens,
    // not hundreds up front for circles nobody hovers.
    // Largest first, so smaller circles stay on top and clickable.
    const shown = [...quakes].sort((a, b) => (b.mag ?? 0) - (a.mag ?? 0));
    const scale = this.mapEl().nativeElement.clientWidth < COMPACT_WIDTH ? COMPACT_SCALE : 1;
    for (const q of shown) {
      const radius = Math.max(4, markerRadius(q.mag) * scale);
      const dot = L.circleMarker([q.lat, q.lon], {
        radius,
        className: `quake-dot quake-dot--${depthClass(q.depth) ?? 'unknown'}`,
        // Colours come from the stylesheet; the list is the keyboard route.
        stroke: true,
        fill: true,
        interactive: !this.locator(),
        bubblingMouseEvents: false
      });
      if (!this.locator()) {
        dot
          .bindTooltip(() => this.tooltip(q, q.id === this.latest()?.id ? this.t().quakes.keyLatest : undefined), {
            direction: 'top',
            offset: [0, -radius],
            className: 'map-tooltip'
          })
          .on('click', () => this.quakeSelected.emit(q.id));
      }
      dot.addTo(this.dotLayer!);
      this.dots.set(q.id, dot);
    }
  }

  private renderLatest(latest: Quake | null): void {
    this.latestLayer?.clearLayers();
    if (latest) {
      L.marker([latest.lat, latest.lon], {
        icon: L.divIcon({ html: epicentreMark(), className: 'quake-latest-anchor', iconSize: [0, 0], iconAnchor: [0, 0] }),
        // Clicks go through to the circle it marks.
        interactive: false,
        keyboard: false,
        zIndexOffset: 2000
      }).addTo(this.latestLayer!);
    }
  }

  /** Small circles are hard to hit exactly, above all with a thumb. */
  private selectNearest(at: L.Point): void {
    const map = this.region!.map;
    let nearest: { id: string; distance: number } | null = null;
    for (const [id, dot] of this.dots) {
      const distance = map.latLngToContainerPoint(dot.getLatLng()).distanceTo(at);
      if (distance <= Math.max(HIT_RADIUS, dot.getRadius()) && distance < (nearest?.distance ?? Infinity)) nearest = { id, distance };
    }
    if (nearest) this.quakeSelected.emit(nearest.id);
  }

  private tooltip(q: Quake, heading?: string): HTMLElement {
    const t = this.i18n.t();
    const locale = this.i18n.locale();
    const tip = document.createElement('span');
    if (heading) tip.append(heading, document.createElement('br'));
    const mag = document.createElement('strong');
    mag.textContent = `M${formatMagnitude(q.mag, locale)}`;
    const when = dateFormat(locale, { dateStyle: 'medium' }).format(q.time);
    tip.append(
      mag,
      ` · ${q.place ?? t.quakes.unknownPlace}`,
      document.createElement('br'),
      `${when} · ${t.quakes.depth} ${t.quakes.depthKm(formatKm(q.depth, locale))}`
    );
    return tip;
  }

  private highlight(id: string | null, pan: boolean): void {
    this.ringLayer?.clearLayers();
    for (const [quakeId, dot] of this.dots) {
      const selected = quakeId === id;
      dot.getElement()?.classList.toggle('is-selected', selected);
      if (!selected) continue;
      dot.bringToFront();
      // The selection ring sits outside the circle, so its depth colour still
      // reads: white, then Blue.
      for (const [name, gap] of [
        ['gap', 1.5],
        ['blue', 4]
      ] as const) {
        L.circleMarker(dot.getLatLng(), {
          radius: dot.getRadius() + gap,
          className: `quake-ring quake-ring--${name}`,
          fill: false,
          interactive: false
        }).addTo(this.ringLayer!);
      }
    }
    const target = id ? this.dots.get(id)?.getLatLng() : undefined;
    if (pan && target && this.region && !this.locator()) revealOnMap(this.region.map, target);
  }
}

/** A target to lay over an epicentre. Built as DOM, never from an HTML string. */
function epicentreMark(): HTMLElement {
  const el = document.createElement('span');
  el.className = 'quake-latest';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  const ring = document.createElementNS(SVG_NS, 'circle');
  ring.setAttribute('cx', '24');
  ring.setAttribute('cy', '24');
  ring.setAttribute('r', '18');
  const ticks = document.createElementNS(SVG_NS, 'path');
  ticks.setAttribute('d', 'M24 0v10M24 38v10M0 24h10M38 24h10');
  svg.append(ring, ticks);
  el.append(svg);
  return el;
}

/** Whether two quakes draw the same: position, size, colour and tooltip. */
function sameQuake(a: Quake | null, b: Quake | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.mag === b.mag &&
    a.depth === b.depth &&
    a.sig === b.sig &&
    a.lat === b.lat &&
    a.lon === b.lon &&
    a.time === b.time &&
    a.place === b.place
  );
}

function sameQuakes(a: readonly Quake[], b: readonly Quake[]): boolean {
  return a.length === b.length && a.every((q, i) => sameQuake(q, b[i]));
}
