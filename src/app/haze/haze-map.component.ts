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
import { CountryCode, placeLabel } from './cities';
import { I18n } from '../i18n/i18n';
import { RegionMap, createRegionMap, revealOnMap, spreadPoints } from '../shared/region-map';

/** Roughly Myanmar to Timor-Leste, Sumatra to the Philippines. */
const REGION_BOUNDS: L.LatLngBoundsExpression = [
  [-10.5, 93.5],
  [23.5, 128.5]
];
/** Narrower than this, in px, the map is a phone's: smaller pins and no country names. */
const COMPACT_WIDTH = 480;
/** Closest two pins' centres may sit, in px: a pin and a sliver of map. */
const PIN_GAP = { regular: 34, compact: 30 };
/** Where the names of the larger countries fit clear of the cities. */
const COUNTRY_LABELS: readonly { code: CountryCode; at: L.LatLngTuple }[] = [
  { code: 'MM', at: [19.6, 96.3] },
  { code: 'TH', at: [15.9, 100.2] },
  { code: 'VN', at: [14.9, 107.9] },
  { code: 'PH', at: [12.4, 122.2] },
  { code: 'ID', at: [0.7, 113.8] }
];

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
  private labelLayer?: L.LayerGroup;
  private readonly markers = new Map<string, { marker: L.Marker; el: HTMLElement; at: L.LatLng }>();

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

    effect(() => {
      const names = this.t().countries;
      if (this.ready()) this.renderLabels(names);
    });
  }

  private initMap(): void {
    const container = this.mapEl().nativeElement;
    this.region = createRegionMap(container, REGION_BOUNDS, this.destroyRef);
    const map = this.region.map;
    this.labelLayer = L.layerGroup().addTo(map);
    this.markerLayer = L.layerGroup().addTo(map);

    const syncSize = () => container.classList.toggle('is-compact', container.clientWidth < COMPACT_WIDTH);
    syncSize();
    // How far crowded pins move apart depends on the zoom and the pin size.
    map.on('zoomend resize', () => {
      syncSize();
      this.placeMarkers();
    });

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
        .bindTooltip(() => this.tooltip(r), { direction: 'top', offset: [0, -16], className: 'map-tooltip' })
        .on('click', () => this.citySelected.emit(r.city.id));

      marker.addTo(this.markerLayer!);
      this.markers.set(r.city.id, { marker, el, at: L.latLng(r.city.lat, r.city.lon) });
    }
    this.placeMarkers();
  }

  /**
   * Every pin shows its number, so neighbours (Singapore, Johor Bahru and
   * Batam sit within a few pixels) are nudged apart, by no more than it takes.
   */
  private placeMarkers(): void {
    const map = this.region?.map;
    if (!map) return;
    const pins = [...this.markers.values()];
    const zoom = map.getZoom();
    const compact = map.getContainer().classList.contains('is-compact');
    const spread = spreadPoints(
      pins.map(p => map.project(p.at, zoom)),
      compact ? PIN_GAP.compact : PIN_GAP.regular
    );
    pins.forEach((p, i) => p.marker.setLatLng(map.unproject([spread[i].x, spread[i].y], zoom)));
  }

  private renderLabels(names: Record<CountryCode, string>): void {
    this.labelLayer?.clearLayers();
    for (const { code, at } of COUNTRY_LABELS) {
      const el = document.createElement('span');
      el.className = 'haze-map__country';
      el.textContent = names[code];
      L.marker(at, {
        icon: L.divIcon({ html: el, className: 'haze-marker-anchor', iconSize: [0, 0], iconAnchor: [0, 0] }),
        interactive: false,
        keyboard: false,
        zIndexOffset: -1000
      }).addTo(this.labelLayer!);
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
