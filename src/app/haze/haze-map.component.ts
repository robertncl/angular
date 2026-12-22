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

import { CityReading } from './air-quality.service';
import { aqiCategory, formatAqi } from './aqi';
import { placeLabel } from './cities';
import { I18n } from '../i18n/i18n';
import { RegionMap, createRegionMap, revealOnMap } from '../shared/region-map';

/** Roughly Myanmar to Timor-Leste, Sumatra to the Philippines. */
const REGION_BOUNDS: L.LatLngBoundsExpression = [
  [-9.5, 95],
  [23, 127]
];
/** Below this zoom, 39 numbered pills overlap; draw colour dots instead. */
const PILL_ZOOM = 6;

@Component({
  selector: 'app-haze-map',
  template: `<div #mapEl class="region-map haze-map" role="group" [attr.aria-label]="t().mapLabel"></div>`,
  styleUrls: ['../shared/region-map.css', './haze-map.component.css'],
  // Leaflet builds marker and tooltip DOM itself, outside Angular's template,
  // so emulated encapsulation can't reach it. Rules are scoped under the
  // component's own classes instead.
  encapsulation: ViewEncapsulation.None,
  host: { class: 'haze-map-host' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HazeMapComponent {
  readonly readings = input.required<readonly CityReading[]>();
  readonly selectedId = input<string | null>(null);
  readonly citySelected = output<string>();

  private readonly mapEl = viewChild.required<ElementRef<HTMLElement>>('mapEl');
  private readonly destroyRef = inject(DestroyRef);
  private readonly ready = signal(false);
  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;

  /**
   * The readings as far as the markers are concerned. Every refresh emits
   * twice, the second time only to fill in wind, which the map doesn't show;
   * treating those as equal avoids redrawing (and closing an open tooltip).
   */
  private readonly markerReadings = computed(() => this.readings(), { equal: sameMarkers });

  private region?: RegionMap;
  private markerLayer?: L.LayerGroup;
  private readonly markers = new Map<string, { marker: L.Marker; el: HTMLElement }>();

  constructor() {
    afterNextRender(() => this.initMap());

    effect(() => {
      const readings = this.markerReadings();
      if (!this.ready()) return;
      this.renderMarkers(readings);
      // Re-apply the current highlight to the new markers without panning;
      // untracked so a selection change doesn't rebuild every marker.
      this.highlight(untracked(this.selectedId), false);
    });

    effect(() => {
      const id = this.selectedId();
      if (!this.ready()) return;
      this.highlight(id, true);
    });

    effect(() => {
      const lead = this.t().mapAttribution;
      if (this.ready()) this.region?.setCreditLead(lead);
    });
  }

  private initMap(): void {
    const container = this.mapEl().nativeElement;
    this.region = createRegionMap(container, REGION_BOUNDS, this.destroyRef);
    const map = this.region.map;
    this.markerLayer = L.layerGroup().addTo(map);

    const syncMarkerSize = () => container.classList.toggle('is-compact', map.getZoom() < PILL_ZOOM);
    map.on('zoomend', syncMarkerSize);
    syncMarkerSize();

    this.ready.set(true);
  }

  private renderMarkers(readings: readonly CityReading[]): void {
    this.markerLayer?.clearLayers();
    this.markers.clear();

    for (const r of readings) {
      const cat = aqiCategory(r.usAqi);
      // Built with textContent rather than an HTML string so nothing from the
      // API ever reaches innerHTML.
      const el = document.createElement('span');
      el.className = 'haze-marker';
      el.dataset['cat'] = cat?.id ?? 'none';
      el.textContent = formatAqi(r.usAqi);

      const marker = L.marker([r.city.lat, r.city.lon], {
        icon: L.divIcon({ html: el, className: 'haze-marker-anchor', iconSize: [0, 0], iconAnchor: [0, 0] }),
        // The city list is the keyboard route to the same data; 39 extra tab
        // stops inside the map would just be in the way.
        keyboard: false,
        riseOnHover: true
      })
        .bindTooltip(() => this.tooltip(r), { direction: 'top', offset: [0, -12], className: 'map-tooltip' })
        .on('click', () => this.citySelected.emit(r.city.id));

      marker.addTo(this.markerLayer!);
      this.markers.set(r.city.id, { marker, el });
    }
  }

  /** Built when the tooltip opens, so it is always in the current language. */
  private tooltip(r: CityReading): HTMLElement {
    const t = this.i18n.t();
    const cat = aqiCategory(r.usAqi);
    const tip = document.createElement('span');
    const name = document.createElement('strong');
    name.textContent = this.i18n.cityName(r.city.id, r.city.name);
    tip.append(
      name,
      ` · ${placeLabel(r.city, t)}`,
      document.createElement('br'),
      `US AQI ${formatAqi(r.usAqi)}${cat ? ` — ${t.categories[cat.id].short}` : ''}`
    );
    return tip;
  }

  private highlight(id: string | null, pan: boolean): void {
    for (const [cityId, { marker, el }] of this.markers) {
      const selected = cityId === id;
      el.classList.toggle('is-selected', selected);
      marker.setZIndexOffset(selected ? 1000 : 0);
    }
    const target = id ? this.markers.get(id) : undefined;
    if (pan && target && this.region) revealOnMap(this.region.map, target.marker.getLatLng());
  }
}

/** Whether two sets of readings draw the same markers: same cities, same AQI. */
function sameMarkers(a: readonly CityReading[], b: readonly CityReading[]): boolean {
  return a.length === b.length && a.every((r, i) => r.city === b[i].city && r.usAqi === b[i].usAqi);
}
