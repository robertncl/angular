import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { SpyLocation, provideLocationMocks } from '@angular/common/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';

import { I18n } from '../i18n/i18n';
import { Viewport } from '../shared/viewport';
import { USGS_EVENT_API } from './earthquake.service';
import { FIRST_ROWS, LIST_STEP, QuakePageComponent } from './quake-page.component';
import { collection, feature } from './quake-fixtures.testing';

const DAY = 86_400_000;
const NOW = Date.now();

const LATEST = feature(
  'us6000ucij',
  { mag: 6.8, sig: 726, time: NOW - 2 * DAY, alert: 'yellow', tsunami: 1, felt: 31, place: '105 km NE of Lospalos, Timor Leste' },
  [127.54, -7.73, 132]
);
const YEAR = [
  LATEST,
  feature('us1', { mag: 5.4, time: NOW - 1 * DAY, place: '30 km SW of Sinabang, Indonesia' }, [96, 2.3, 25]),
  feature('us2', { mag: 7.1, time: NOW - 100 * DAY, place: 'Banda Sea', sig: 800 }, [129, -6.5, 540]),
  feature('us3', { mag: 5.0, time: NOW - 200 * DAY, place: 'Mindanao, Philippines' }, [126, 7, 60])
];

describe('QuakePageComponent', () => {
  let fixture: ComponentFixture<QuakePageComponent>;
  let http: HttpTestingController;
  let location: SpyLocation;
  let el: HTMLElement;

  function create(path = '/earthquakes', compact = false): void {
    TestBed.configureTestingModule({
      imports: [QuakePageComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideLocationMocks(),
        // The test browser's window is phone-sized, so the layout is set here.
        { provide: Viewport, useValue: { compact: signal(compact) } }
      ],
      // Keep Leaflet out of these tests; the map has its own spec.
      deferBlockBehavior: DeferBlockBehavior.Manual
    });
    http = TestBed.inject(HttpTestingController);
    location = TestBed.inject(Location) as SpyLocation;
    location.setInitialPath(path);
    fixture = TestBed.createComponent(QuakePageComponent);
    el = fixture.nativeElement;
  }

  const eventsRequest = (): TestRequest => http.expectOne(r => r.url === USGS_EVENT_API && r.params.has('minmagnitude'));
  const latestRequest = (): TestRequest => http.expectOne(r => r.url === USGS_EVENT_API && r.params.has('minsig'));

  async function load(events = YEAR, latest: unknown[] = [LATEST]): Promise<void> {
    await fixture.whenStable();
    eventsRequest().flush(collection(...events));
    latestRequest().flush(collection(...latest));
    await fixture.whenStable();
  }

  const text = (selector: string) => el.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  const rows = () => Array.from(el.querySelectorAll<HTMLElement>('.quake-row'));
  const select = async (id: string, value: string) => {
    const s = el.querySelector<HTMLSelectElement>(id)!;
    s.value = value;
    s.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };

  afterEach(() => http.verify());

  it('leads with the latest significant earthquake and summarises the past year', async () => {
    create();
    await load();
    expect(text('#overview-title')).toBe('Magnitude 6.8, 105 km NE of Lospalos, Timor Leste');
    expect(text('.latest__meta')).toContain('2 days ago');
    expect(text('.latest__meta')).toContain('132 km, intermediate');
    expect(text('.overview__summary')).toContain('4 earthquakes of magnitude 5.0 or more in the past year');
    expect(text('.overview__summary')).toContain('Strongest: M7.1, Banda Sea');
    expect(TestBed.inject(Title).getTitle()).toBe('Earthquakes in Southeast Asia · Haze Watch');
  });

  it('opens on the latest significant quake, with its impact details', async () => {
    create();
    await load();
    expect(text('#detail-title')).toBe('105 km NE of Lospalos, Timor Leste');
    expect(text('.detail__kind')).toBe('Latest significant');
    expect(text('.magnitude__number')).toBe('6.8');
    expect(text('.significant-note')).toBe('USGS rates this a significant event.');
    expect(text('.pager')).toBe('Yellow: some damage and casualties possible');
    expect(text('.detail .alert__title')).toBe('Ocean-region event');
    expect(text('.detail .facts')).toContain('7.73° S, 127.54° E');
    expect(text('.detail .facts')).toContain('31 people reported feeling it');
    const link = el.querySelector<HTMLAnchorElement>('.detail__usgs')!;
    expect(link.href).toBe('https://earthquake.usgs.gov/earthquakes/eventpage/us6000ucij');
    expect(link.rel).toBe('noopener noreferrer');
  });

  it('lists the newest first and selects from the list', async () => {
    create();
    await load();
    expect(rows().map(r => r.querySelector('.quake-row__place')!.textContent!.trim())).toEqual([
      '30 km SW of Sinabang, Indonesia',
      '105 km NE of Lospalos, Timor Leste',
      'Banda Sea',
      'Mindanao, Philippines'
    ]);
    expect(rows().map(r => !!r.querySelector('.badge'))).toEqual([false, true, true, false]);
    rows()[2].querySelector('button')!.click();
    await fixture.whenStable();
    expect(text('#detail-title')).toBe('Banda Sea');
    expect(rows()[2].querySelector('button')!.getAttribute('aria-current')).toBe('true');
    expect(text('.depth')).toBe('540 km, deep');
    expect(location.urlChanges.at(-1)).toBe('replace: /earthquakes?event=us2');
    expect(text('.announcer')).toBe('Showing magnitude 7.1, Banda Sea.');
  });

  it('sorts strongest first and raises the magnitude floor without refetching', async () => {
    create();
    await load();
    await select('#quake-sort', 'strongest');
    expect(rows().map(r => r.querySelector('.quake-row__mag')!.textContent!.replace('Magnitude', '').trim())).toEqual(['7.1', '6.8', '5.4', '5.0']);

    expect(Array.from(el.querySelectorAll('#quake-magnitude option')).map(o => o.textContent)).toEqual([
      '5.0 or more',
      '6.0 or more',
      '7.0 or more'
    ]);
    await select('#quake-magnitude', '6');
    expect(rows().length).toBe(2);
    expect(text('.overview__summary')).toContain('2 earthquakes of magnitude 6.0 or more');
  });

  it('lists a page of events at a time, and starts over when the filters change', async () => {
    const total = 2 * LIST_STEP + 10;
    const many = Array.from({ length: total }, (_, i) => feature(`q${i}`, { mag: 5.5, time: NOW - i * 3_600_000 }));
    create();
    // Focus only works on elements in the document.
    document.body.appendChild(el);
    try {
      await load(many);
      const more = () => el.querySelector<HTMLButtonElement>('.show-more');
      expect(rows().length).toBe(FIRST_ROWS);
      expect(text('.overview__summary')).toContain(`${total} earthquakes`);
      expect(text('.list-more__count')).toBe(`Showing ${FIRST_ROWS} of ${total}`);
      expect(more()!.textContent).toBe(`Show ${LIST_STEP} more`);

      more()!.click();
      await fixture.whenStable();
      expect(rows().length).toBe(FIRST_ROWS + LIST_STEP);
      expect(document.activeElement).toBe(rows()[FIRST_ROWS].querySelector('button'));
      expect(more()!.textContent).toBe(`Show ${LIST_STEP} more`);

      more()!.click();
      await fixture.whenStable();
      expect(rows().length).toBe(total);
      expect(more()).toBeNull();

      await select('#quake-sort', 'strongest');
      expect(rows().length).toBe(FIRST_ROWS);
    } finally {
      el.remove();
    }
  });

  it('fetches a longer period on demand and keeps it in the URL', async () => {
    create();
    await load();
    await select('#quake-period', 'decade');
    const req = eventsRequest();
    expect(req.request.params.get('minmagnitude')).toBe('6');
    req.flush(collection(YEAR[2]));
    await fixture.whenStable();
    expect(rows().length).toBe(1);
    expect(text('.overview__summary')).toContain('1 earthquake of magnitude 6.0 or more in the past 10 years');
    expect(location.urlChanges.at(-1)).toBe('replace: /earthquakes?period=decade&event=us6000ucij');
  });

  it('restores the period and selection from the URL', async () => {
    create('/earthquakes?period=century&event=us2');
    await fixture.whenStable();
    const events = eventsRequest();
    expect(events.request.params.get('minmagnitude')).toBe('7');
    events.flush(collection(YEAR[2]));
    latestRequest().flush(collection(LATEST));
    await fixture.whenStable();
    expect(el.querySelector<HTMLSelectElement>('#quake-period')!.value).toBe('century');
    // The linked quake stays selected; the latest significant one doesn't take over.
    expect(text('#detail-title')).toBe('Banda Sea');
  });

  it('keeps a linked quake selected when the latest one loads first', async () => {
    create('/earthquakes?event=us2');
    await fixture.whenStable();
    latestRequest().flush(collection(LATEST));
    await fixture.whenStable();
    expect(text('#detail-title')).not.toContain('Lospalos');
    eventsRequest().flush(collection(...YEAR));
    await fixture.whenStable();
    expect(text('#detail-title')).toBe('Banda Sea');
  });

  describe('on a phone', () => {
    const list = () => el.querySelector<HTMLElement>('.screen')!;

    it('lists every quake, and leaves the URL to the detail screen', async () => {
      create('/earthquakes', true);
      await load();
      expect(rows().length).toBe(4);
      expect(el.querySelector('table')).toBeNull();
      expect(text('#quakes-tab-list')).toBe('List 4');
      await select('#quake-period', 'decade');
      eventsRequest().flush(collection(YEAR[2]));
      await fixture.whenStable();
      expect(location.urlChanges.at(-1)).toBe('replace: /earthquakes?period=decade');
    });

    it('lists a page of events at a time', async () => {
      create('/earthquakes', true);
      await load(Array.from({ length: LIST_STEP + 5 }, (_, i) => feature(`q${i}`, { time: NOW - i * DAY })));
      expect(rows().length).toBe(LIST_STEP);
      el.querySelector<HTMLButtonElement>('.show-more')!.click();
      await fixture.whenStable();
      expect(rows().length).toBe(LIST_STEP + 5);
      expect(el.querySelector('.show-more')).toBeNull();
    });

    it('opens a quake as its own screen, and Back returns to the list', async () => {
      create('/earthquakes', true);
      await load();
      rows()[2].click();
      await fixture.whenStable();
      expect(location.urlChanges.at(-1)).toBe('/earthquakes?event=us2');
      expect(list().hidden).toBe(true);
      expect(text('h1#detail-title')).toBe('Banda Sea');

      location.back();
      await fixture.whenStable();
      expect(list().hidden).toBe(false);
      expect(el.querySelector('#detail-title')).toBeNull();
    });

    it('opens the latest from its button, and a linked quake goes back to its period’s list', async () => {
      create('/earthquakes?period=century&event=us2', true);
      await load([YEAR[2]]);
      expect(text('h1#detail-title')).toBe('Banda Sea');
      el.querySelector<HTMLElement>('.bar__back')!.click();
      await fixture.whenStable();
      expect(location.urlChanges.at(-1)).toBe('replace: /earthquakes?period=century');
      el.querySelector<HTMLElement>('.see-details')!.click();
      await fixture.whenStable();
      expect(text('h1#detail-title')).toBe('105 km NE of Lospalos, Timor Leste');
    });
  });

  it('explains a failed load and retries', async () => {
    create();
    await fixture.whenStable();
    eventsRequest().error(new ProgressEvent('error'), { status: 0 });
    latestRequest().flush('oops', { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    expect(text('.banner .alert__body')).toContain('Could not reach the USGS earthquake service');
    expect(text('#overview-title')).toBe('Couldn’t load the latest significant earthquake');

    el.querySelector<HTMLButtonElement>('.banner .button')!.click();
    await load();
    expect(el.querySelector('.banner')).toBeNull();
    expect(rows().length).toBe(4);
  });

  it('says so when the region has no significant quake on record', async () => {
    create();
    await load(YEAR.slice(1), []);
    expect(text('#overview-title')).toBe('No significant earthquakes found for the region');
    expect(text('.detail__empty')).toBe('Select an earthquake on the map or in the list for details.');
  });

  it('renders USGS place names as text, never as HTML', async () => {
    create();
    await load([feature('evil', { place: '<img src=x onerror=alert(1)>' })], []);
    expect(rows()[0].textContent).toContain('<img src=x onerror=alert(1)>');
    expect(el.querySelector('img[src="x"]')).toBeNull();
  });

  it('follows the language picker', async () => {
    create();
    await load();
    await TestBed.inject(I18n).use('zh', false);
    await fixture.whenStable();
    expect(text('#overview-title')).toBe('6.8 级地震，105 km NE of Lospalos, Timor Leste');
    expect(text('.detail .facts')).toContain('南纬 7.73°，东经 127.54°');
    await TestBed.inject(I18n).use('en', false);
  });
});
