import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { Subject, catchError, finalize, map, of, switchMap, tap } from 'rxjs';

import { I18n } from '../i18n/i18n';
import { dateFormat, numberFormat } from '../shared/intl';
import { Navigation } from '../shared/navigation';
import { SiteHeaderComponent } from '../shared/site-header.component';
import { EarthquakeService, PERIOD_ORDER, PERIODS, Quake, QuakeError, QuakePeriod } from './earthquake.service';
import { QuakeMapComponent } from './quake-map.component';
import { DepthClass, QuakeSort, depthClass, formatKm, formatMagnitude, isSignificant, relativeTime, sortQuakes, strongest } from './quake';

const MINUTE_MS = 60 * 1000;
/** USGS posts most regional events within minutes; this keeps the page about that fresh. */
const REFRESH_MS = 5 * MINUTE_MS;
const TICK_MS = 30 * 1000;
/** Raising the magnitude floor within a period: these steps, above the period's own. */
const MAGNITUDE_STEPS = [5, 6, 7];

/** Rows the list starts with, and adds per "show more". A year runs to hundreds. */
export const LIST_STEP = 50;

type EventsState = { status: 'loading' } | { status: 'ready'; quakes: Quake[] } | { status: 'error'; error: QuakeError };

@Component({
  selector: 'app-quake-page',
  imports: [QuakeMapComponent, SiteHeaderComponent],
  templateUrl: './quake-page.component.html',
  styleUrls: ['../shared/page.css', './quake-page.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuakePageComponent {
  private readonly earthquakes = inject(EarthquakeService);
  private readonly location = inject(Location);
  private readonly title = inject(Title);
  private readonly nav = inject(Navigation);
  private readonly i18n = inject(I18n);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly t = this.i18n.t;
  private readonly detailPanel = viewChild<ElementRef<HTMLElement>>('detailPanel');
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');
  private readonly injector = inject(Injector);
  private readonly topbar = viewChild.required(SiteHeaderComponent, { read: ElementRef });

  protected readonly periods = PERIOD_ORDER;
  protected readonly depthClasses: readonly DepthClass[] = ['shallow', 'intermediate', 'deep'];

  protected readonly period = signal<QuakePeriod>('year');
  /** A floor above the period's own minimum magnitude, or null for none. */
  protected readonly minMagnitude = signal<number | null>(null);
  protected readonly sortOrder = signal<QuakeSort>('newest');
  protected readonly selectedId = signal<string | null>(null);

  protected readonly events = signal<EventsState>({ status: 'loading' });
  /** The last good list, kept on screen while a refresh or a period change loads. */
  protected readonly quakes = signal<readonly Quake[]>([]);
  /** Which period `quakes` holds; the summary describes it, not a period still loading. */
  protected readonly quakesPeriod = signal<QuakePeriod>('year');
  protected readonly latest = signal<Quake | null>(null);
  protected readonly latestLoaded = signal(false);
  protected readonly latestFailed = signal(false);
  protected readonly updatedAt = signal<number | null>(null);
  /** Page clock for "3 hours ago"; advanced on every check. */
  protected readonly now = signal(Date.now());
  protected readonly announcement = signal('');

  protected readonly loading = computed(() => this.events().status === 'loading');
  protected readonly loadError = computed(() => {
    const state = this.events();
    return state.status === 'error' ? state.error : null;
  });

  protected readonly baseMagnitude = computed(() => PERIODS[this.period()].minMagnitude);
  protected readonly magnitudeOptions = computed(() => {
    const base = this.baseMagnitude();
    return [base, ...MAGNITUDE_STEPS.filter(m => m > base)];
  });
  protected readonly floor = computed(() => Math.max(this.minMagnitude() ?? 0, PERIODS[this.quakesPeriod()].minMagnitude));

  protected readonly visible = computed(() => {
    const floor = this.floor();
    return this.quakes().filter(q => (q.mag ?? 0) >= floor);
  });
  protected readonly sorted = computed(() => sortQuakes(this.visible(), this.sortOrder()));
  private readonly listLimit = signal(LIST_STEP);
  /** The rows on the page; the map and the counts always cover every match. */
  protected readonly listed = computed(() => this.sorted().slice(0, this.listLimit()));
  protected readonly nextCount = computed(() => Math.min(LIST_STEP, this.sorted().length - this.listed().length));
  protected readonly strongest = computed(() => strongest(this.visible()));

  private readonly byId = computed(() => {
    const byId = new Map(this.quakes().map(q => [q.id, q]));
    const latest = this.latest();
    if (latest) byId.set(latest.id, latest);
    return byId;
  });
  protected readonly selected = computed(() => {
    const id = this.selectedId();
    return id ? (this.byId().get(id) ?? null) : null;
  });

  protected readonly summary = computed(() =>
    this.t().quakes.summary(this.visible().length, this.magnitude(this.floor()), this.quakesPeriod())
  );

  private readonly requests = new Subject<{ period: QuakePeriod; force: boolean }>();
  private lastFetch = 0;

  constructor() {
    this.requests
      .pipe(
        switchMap(({ period, force }) => {
          this.events.set({ status: 'loading' });
          return this.earthquakes.getEvents(period, force).pipe(
            tap(quakes => {
              this.quakes.set(quakes);
              this.quakesPeriod.set(period);
              this.updatedAt.set(Date.now());
            }),
            map((quakes): EventsState => ({ status: 'ready', quakes })),
            catchError((error: QuakeError) => of<EventsState>({ status: 'error', error }))
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe(state => this.events.set(state));

    const params = new URLSearchParams(this.location.path().split('?')[1] ?? '');
    const period = params.get('period');
    if (period && PERIOD_ORDER.includes(period as QuakePeriod)) this.period.set(period as QuakePeriod);
    const event = params.get('event');
    if (event && /^[a-z0-9]{1,40}$/i.test(event)) this.selectedId.set(event);

    effect(() => this.title.setTitle(this.t().quakes.pageTitle));

    this.load(false);
    this.scheduleRefreshes();

    afterNextRender(() => {
      // Arriving from another page: start reading at the content, as after a page load.
      if (this.nav.takeFocusRequest()) document.getElementById('content')?.focus({ preventScroll: true });
    });
  }

  refresh(): void {
    this.load(true);
  }

  protected setPeriod(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as QuakePeriod;
    if (!PERIOD_ORDER.includes(value)) return;
    this.period.set(value);
    this.listLimit.set(LIST_STEP);
    // A floor at or below the new period's own minimum is just the default.
    const floor = this.minMagnitude();
    if (floor != null && floor <= PERIODS[value].minMagnitude) this.minMagnitude.set(null);
    this.requests.next({ period: value, force: false });
    this.syncUrl();
  }

  protected setMinMagnitude(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.minMagnitude.set(Number.isFinite(value) && value > this.baseMagnitude() ? value : null);
    this.listLimit.set(LIST_STEP);
  }

  protected setSort(event: Event): void {
    this.sortOrder.set((event.target as HTMLSelectElement).value === 'strongest' ? 'strongest' : 'newest');
    this.listLimit.set(LIST_STEP);
  }

  /** Add rows and move focus to the first new one, so keyboard and screen-reader users carry on from there. */
  protected showMore(): void {
    const first = this.listed().length;
    this.listLimit.update(n => n + LIST_STEP);
    afterNextRender(
      () => this.list()?.nativeElement.querySelectorAll<HTMLElement>('.quake-row')[first]?.focus({ preventScroll: true }),
      { injector: this.injector }
    );
  }

  protected select(id: string, reveal = true): void {
    const q = this.byId().get(id);
    if (!q) return;
    this.selectedId.set(id);
    this.syncUrl();
    this.announcement.set(this.t().quakes.showing(this.magnitude(q.mag), this.place(q)));
    if (reveal) this.revealDetail();
  }

  /** From the headline: select the quake and bring the map to it. */
  protected showOnMap(q: Quake): void {
    this.select(q.id, false);
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('quake-map')?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }

  // --- Template helpers ---------------------------------------------------

  protected magnitude(mag: number | null): string {
    return formatMagnitude(mag, this.i18n.locale());
  }

  protected km(km: number | null): string {
    return this.t().quakes.depthKm(formatKm(km, this.i18n.locale()));
  }

  protected depthOf(q: Quake): DepthClass | null {
    return depthClass(q.depth);
  }

  protected significant(q: Quake): boolean {
    return isSignificant(q);
  }

  protected place(q: Quake): string {
    return q.place ?? this.t().quakes.unknownPlace;
  }

  /** In the reader's own time zone; `zone` names it, for the detail card. */
  protected when(time: number, zone = false): string {
    return dateFormat(this.i18n.locale(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZoneName: zone ? 'short' : undefined
    }).format(time);
  }

  protected whenUtc(time: number): string {
    const formatted = dateFormat(this.i18n.locale(), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone: 'UTC'
    }).format(time);
    return this.t().quakes.timeUtc(formatted);
  }

  protected iso(time: number): string {
    return new Date(time).toISOString();
  }

  protected ago(time: number): string {
    return relativeTime(time, this.now(), this.i18n.locale());
  }

  protected localTime(epochMs: number): string {
    return dateFormat(this.i18n.locale(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(epochMs);
  }

  /** "7.73° S, 127.54° E", written the reader's way (LS/BT, 南纬/东经…). */
  protected coordinates(q: Quake): string {
    const fmt = numberFormat(this.i18n.locale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return this.t().quakes.latLon(fmt.format(Math.abs(q.lat)), q.lat < 0 ? 'S' : 'N', fmt.format(Math.abs(q.lon)), q.lon < 0 ? 'W' : 'E');
  }

  protected count(n: number): string {
    return numberFormat(this.i18n.locale()).format(n);
  }

  protected errorText(error: QuakeError): string {
    const errors = this.t().quakes.errors;
    switch (error.code) {
      case 'offline':
        return errors.offline;
      case 'rate-limited':
        return errors.rateLimited;
      case 'api':
        return errors.api(error.detail ?? '');
      default:
        return errors.unexpected;
    }
  }

  // --- Internals ----------------------------------------------------------

  private load(force: boolean): void {
    this.lastFetch = Date.now();
    this.now.set(this.lastFetch);
    this.requests.next({ period: this.period(), force });
    this.earthquakes
      .getLatestSignificant(force)
      .pipe(
        finalize(() => this.latestLoaded.set(true)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: latest => {
          this.latest.set(latest);
          this.latestFailed.set(false);
          // With nothing chosen yet (or a stale ?event=), open on the latest significant quake.
          if (latest && !this.selected()) this.selectedId.set(latest.id);
        },
        // Keep the last one shown; the headline only says so when there's none.
        error: () => this.latestFailed.set(true)
      });
  }

  /** Every few minutes while the page is visible; at once on coming back to it or back online. */
  private scheduleRefreshes(): void {
    const due = () => document.visibilityState === 'visible' && Date.now() - this.lastFetch >= REFRESH_MS;
    const check = () => {
      this.now.set(Date.now());
      if (due()) this.load(false);
    };
    const timer = setInterval(check, TICK_MS);
    const onVisible = () => check();
    const onOnline = () => this.load(true);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    this.destroyRef.onDestroy(() => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    });
  }

  private syncUrl(): void {
    const params = new URLSearchParams();
    if (this.period() !== 'year') params.set('period', this.period());
    const id = this.selectedId();
    if (id) params.set('event', id);
    const [path] = this.location.path().split('?');
    this.location.replaceState(path, params.toString());
  }

  /** As on the dashboard: on a phone the detail card sits below the map, so bring it into view. */
  private revealDetail(): void {
    const el = this.detailPanel()?.nativeElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // On phones the bar scrolls away; the window's own top edge is then the limit.
    const covered = Math.max(0, (this.topbar().nativeElement as HTMLElement).getBoundingClientRect().bottom);
    if (rect.top >= covered && rect.top < window.innerHeight * 0.5) return;
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  }
}
