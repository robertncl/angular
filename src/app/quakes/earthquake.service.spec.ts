import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { EarthquakeService, PERIODS, QuakeError, REQUEST_TIMEOUT_MS, SIGNIFICANT, USGS_EVENT_API, parseQuakes, startTime } from './earthquake.service';
import { collection, feature } from './quake-fixtures.testing';

describe('parseQuakes', () => {
  it('reads the fields the page shows, newest first', () => {
    const older = feature('us1', { time: 1000, mag: 6.8, alert: 'yellow', tsunami: 1, felt: 12, sig: 726 }, [127.54, -7.73, 132]);
    const newer = feature('us2', { time: 2000 });
    const [a, b] = parseQuakes(collection(older, newer));
    expect(a.id).toBe('us2');
    expect(b).toEqual({
      id: 'us1',
      mag: 6.8,
      magType: 'mww',
      place: '105 km NE of Lospalos, Timor Leste',
      time: 1000,
      lat: -7.73,
      lon: 127.54,
      depth: 132,
      sig: 726,
      alert: 'yellow',
      tsunami: true,
      felt: 12,
      url: 'https://earthquake.usgs.gov/earthquakes/eventpage/us1'
    });
  });

  it('drops features without an id, a time or a valid position', () => {
    const quakes = parseQuakes(
      collection(
        feature('ok'),
        { ...feature('x'), id: undefined },
        feature('no-time', { time: null }),
        feature('bad-lat', {}, [100, 95, 10]),
        feature('bad-lon', {}, ['100', 5, 10]),
        null,
        'junk'
      )
    );
    expect(quakes.map(q => q.id)).toEqual(['ok']);
  });

  it('only keeps links to USGS, and only known PAGER levels', () => {
    const [q] = parseQuakes(collection(feature('us1', { url: 'javascript:alert(1)', alert: 'purple' })));
    expect(q.url).toBeNull();
    expect(q.alert).toBeNull();
    const [lookalike] = parseQuakes(collection(feature('us2', { url: 'https://earthquake.usgs.gov.evil.example/x' })));
    expect(lookalike.url).toBeNull();
  });

  it('tolerates missing optional values', () => {
    const [q] = parseQuakes(collection(feature('us1', { mag: null, place: '  ', magType: 42, sig: undefined }, [100, 5])));
    expect(q).toMatchObject({ mag: null, place: null, magType: null, sig: 0, depth: null });
  });

  it('rejects a body that is not a feature collection', () => {
    expect(() => parseQuakes({ error: 'nope' })).toThrowError(QuakeError);
  });
});

describe('startTime', () => {
  it('rounds down to the hour, so repeat requests share a URL', () => {
    const now = Date.UTC(2026, 11, 5, 7, 41, 12);
    expect(startTime(PERIODS.month, now)).toBe('2026-11-05T07:00:00');
    expect(startTime(PERIODS.century, now)).toBe('1900-01-01');
  });
});

describe('EarthquakeService', () => {
  let service: EarthquakeService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(EarthquakeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('asks USGS for the region and the period’s magnitude floor', async () => {
    const result = firstValueFrom(service.getEvents('decade'));
    const req = http.expectOne(r => r.url === USGS_EVENT_API);
    const p = req.request.params;
    expect(p.get('format')).toBe('geojson');
    expect(p.get('eventtype')).toBe('earthquake');
    expect([p.get('minlatitude'), p.get('maxlatitude'), p.get('minlongitude'), p.get('maxlongitude')]).toEqual(['-12', '25', '90', '141']);
    expect(p.get('minmagnitude')).toBe('6');
    expect(p.get('orderby')).toBe('time');
    req.flush(collection(feature('us1')));
    expect((await result).map(q => q.id)).toEqual(['us1']);
  });

  it('caches a period briefly, unless forced', async () => {
    const first = firstValueFrom(service.getEvents('year'));
    http.expectOne(r => r.url === USGS_EVENT_API).flush(collection(feature('us1')));
    await first;

    expect((await firstValueFrom(service.getEvents('year'))).length).toBe(1);
    http.expectNone(r => r.url === USGS_EVENT_API);

    const forced = firstValueFrom(service.getEvents('year', true));
    http.expectOne(r => r.url === USGS_EVENT_API).flush(collection());
    expect(await forced).toEqual([]);
  });

  it('puts a time limit on every request', () => {
    service.getEvents('century').subscribe();
    const req = http.expectOne(r => r.url === USGS_EVENT_API);
    expect(req.request.timeout).toBe(REQUEST_TIMEOUT_MS);
    req.flush(collection());
  });

  it('finds the latest significant quake over the whole record', async () => {
    const result = firstValueFrom(service.getLatestSignificant());
    const req = http.expectOne(r => r.url === USGS_EVENT_API);
    expect(req.request.params.get('minsig')).toBe(String(SIGNIFICANT));
    expect(req.request.params.get('limit')).toBe('1');
    expect(req.request.params.get('starttime')).toBe('1900-01-01');
    req.flush(collection(feature('us6000ucij', { sig: 726 })));
    expect((await result)?.id).toBe('us6000ucij');
  });

  it('returns null when there is no significant quake', async () => {
    const result = firstValueFrom(service.getLatestSignificant());
    http.expectOne(r => r.url === USGS_EVENT_API).flush(collection());
    expect(await result).toBeNull();
  });

  it('classifies failures', async () => {
    const errorOf = async (flush: (req: ReturnType<HttpTestingController['expectOne']>) => void) => {
      const result = firstValueFrom(service.getEvents('month', true)).catch(e => e as QuakeError);
      flush(http.expectOne(r => r.url === USGS_EVENT_API));
      return (await result) as QuakeError;
    };
    expect((await errorOf(r => r.error(new ProgressEvent('error'), { status: 0 }))).code).toBe('offline');
    expect((await errorOf(r => r.flush('slow down', { status: 429, statusText: 'Too Many Requests' }))).code).toBe('rate-limited');
    const api = await errorOf(r =>
      r.flush('\nError 400: Bad Request\n\nBad minmagnitude value', { status: 400, statusText: 'Bad Request' })
    );
    expect(api.code).toBe('api');
    expect(api.detail).toBe('Error 400: Bad Request');
  });
});
