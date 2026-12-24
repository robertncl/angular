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
import { depthClass, formatKm, formatMagnitude, isSignificant, markerRadius } from './quake';

/** Myanmar and the Andaman Sea to Indonesian Papua. */
const QUAKE_BOUNDS: L.LatLngBoundsExpression = [
  [-11, 92],
  [24, 140]
];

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
   * tooltip and panning back to the selection.
   */
  private readonly drawnQuakes = computed(() => this.quakes(), { equal: sameQuakes });
  private readonly drawnLatest = computed(() => this.latest(), { equal: sameQuake });

  private region?: RegionMap;
  private dotLayer?: L.LayerGroup;
  private latestLayer?: L.LayerGroup;
  private readonly dots = new Map<string, L.CircleMarker>();
  private latestMarker?: L.Marker;
  private latestEl?: HTMLElement;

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
      // The target's label follows the locale, so a language change redraws it.
      this.t();
      if (!this.ready()) return;
      this.renderLatest(latest);
      untracked(() => this.highlight(this.selectedId(), false));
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
    this.region = createRegionMap(this.mapEl().nativeElement, QUAKE_BOUNDS, this.destroyRef);
    // SVG circles: crisp at any zoom, and each one takes a CSS class.
    this.dotLayer = L.layerGroup().addTo(this.region.map);
    this.latestLayer = L.layerGroup().addTo(this.region.map);
    this.ready.set(true);
  }

  private renderDots(quakes: readonly Quake[]): void {
    this.dotLayer?.clearLayers();
    this.dots.clear();

    // Tooltips are passed as functions: Leaflet builds each one when it opens,
    // not hundreds up front for circles nobody hovers.
    // Largest first, so smaller circles stay on top and clickable.
    const ordered = [...quakes].sort((a, b) => (b.mag ?? 0) - (a.mag ?? 0));
    for (const q of ordered) {
      const classes = ['quake-dot', `quake-dot--${depthClass(q.depth) ?? 'unknown'}`];
      if (isSignificant(q)) classes.push('is-significant');
      const dot = L.circleMarker([q.lat, q.lon], {
        radius: markerRadius(q.mag),
        className: classes.join(' '),
        // Colours come from the stylesheet; the list is the keyboard route.
        stroke: true,
        fill: true,
        bubblingMouseEvents: false
      })
        .bindTooltip(() => this.tooltip(q), { direction: 'top', offset: [0, -markerRadius(q.mag)], className: 'map-tooltip' })
        .on('click', () => this.quakeSelected.emit(q.id));
      dot.addTo(this.dotLayer!);
      this.dots.set(q.id, dot);
    }
  }

  private renderLatest(latest: Quake | null): void {
    this.latestLayer?.clearLayers();
    this.latestMarker = undefined;
    this.latestEl = undefined;

    if (latest) {
      this.latestEl = this.epicentreMark(latest);
      this.latestMarker = L.marker([latest.lat, latest.lon], {
        icon: L.divIcon({ html: this.latestEl, className: 'quake-latest-anchor', iconSize: [0, 0], iconAnchor: [0, 0] }),
        keyboard: false,
        zIndexOffset: 2000
      })
        .bindTooltip(() => this.tooltip(latest, this.t().quakes.keyLatest), { direction: 'top', offset: [0, -18], className: 'map-tooltip' })
        .on('click', () => this.quakeSelected.emit(latest.id));
      this.latestMarker.addTo(this.latestLayer!);
    }
  }

  /** A target over the epicentre, labelled with its magnitude. Built as DOM, never from an HTML string. */
  private epicentreMark(q: Quake): HTMLElement {
    const el = document.createElement('span');
    el.className = 'quake-latest';
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 40 40');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('quake-latest__target');
    for (const r of [17, 9]) {
      const ring = document.createElementNS(SVG_NS, 'circle');
      ring.setAttribute('cx', '20');
      ring.setAttribute('cy', '20');
      ring.setAttribute('r', String(r));
      svg.append(ring);
    }
    for (const d of ['M20 0v8', 'M20 32v8', 'M0 20h8', 'M32 20h8']) {
      const tick = document.createElementNS(SVG_NS, 'path');
      tick.setAttribute('d', d);
      svg.append(tick);
    }
    const dot = document.createElementNS(SVG_NS, 'circle');
    dot.setAttribute('cx', '20');
    dot.setAttribute('cy', '20');
    dot.setAttribute('r', '3');
    dot.classList.add('quake-latest__centre');
    svg.append(dot);

    const label = document.createElement('span');
    label.className = 'quake-latest__label';
    label.textContent = `M${formatMagnitude(q.mag, this.i18n.locale())}`;
    el.append(svg, label);
    return el;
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
    for (const [quakeId, dot] of this.dots) {
      const selected = quakeId === id;
      dot.getElement()?.classList.toggle('is-selected', selected);
      if (selected) dot.bringToFront();
    }
    this.latestEl?.classList.toggle('is-selected', this.drawnLatest()?.id === id);
    const target = id ? (this.dots.get(id)?.getLatLng() ?? (this.drawnLatest()?.id === id ? this.latestMarker?.getLatLng() : undefined)) : undefined;
    if (pan && target && this.region) revealOnMap(this.region.map, target);
  }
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
