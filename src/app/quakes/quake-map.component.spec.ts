import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuakeMapComponent } from './quake-map.component';
import { quake } from './quake-fixtures.testing';

describe('QuakeMapComponent', () => {
  let fixture: ComponentFixture<QuakeMapComponent>;
  let host: HTMLElement;

  const quakes = [
    quake('shallow', { depth: 10, mag: 5.1, lat: 3, lon: 97 }),
    quake('mid', { depth: 120, mag: 6.2, sig: 650, lat: -7, lon: 110 }),
    quake('deep', { depth: 550, mag: 7.4, lat: 6, lon: 124 })
  ];
  const latest = quake('latest', { depth: null, mag: 6.8, sig: 726, lat: -7.73, lon: 127.54 });

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [QuakeMapComponent], providers: [provideZonelessChangeDetection()] });
    fixture = TestBed.createComponent(QuakeMapComponent);
    host = fixture.nativeElement;
    host.style.blockSize = '450px';
    host.style.inlineSize = '600px';
    document.body.appendChild(host);
    fixture.componentRef.setInput('quakes', quakes);
    fixture.componentRef.setInput('latest', latest);
    fixture.componentRef.setInput('selectedId', 'mid');
    await fixture.whenStable();
  });

  afterEach(() => host.remove());

  function dots(): SVGPathElement[] {
    return Array.from(host.querySelectorAll<SVGPathElement>('path.quake-dot'));
  }

  function dot(depth: string): SVGPathElement {
    return host.querySelector<SVGPathElement>(`path.quake-dot--${depth}`)!;
  }

  it('draws a circle per quake, and the latest, classed by depth, largest underneath', () => {
    expect(dots().length).toBe(4);
    // Later SVG siblings paint on top: the M5.1 sits above the M7.4.
    expect(dot('deep').compareDocumentPosition(dot('shallow')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dot('deep').getAttribute('d')).not.toBe(dot('shallow').getAttribute('d'));
  });

  function center(e: Element): { x: number; y: number } {
    const r = e.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }

  it('rings the selected circle in Blue, and moves the ring with the selection', async () => {
    const ringAt = () => center(host.querySelector('.quake-ring--blue')!);
    expect(host.querySelectorAll('.quake-ring--blue').length).toBe(1);
    expect(ringAt().x).toBeCloseTo(center(dot('intermediate')).x, 0);

    fixture.componentRef.setInput('selectedId', 'shallow');
    await fixture.whenStable();
    expect(host.querySelectorAll('.quake-ring--blue').length).toBe(1);
    expect(ringAt().x).toBeCloseTo(center(dot('shallow')).x, 0);
  });

  it('marks the latest significant quake with a target', () => {
    expect(host.querySelectorAll('.quake-latest svg').length).toBe(1);
  });

  it('reports clicks on circles, and near them', () => {
    const picked: string[] = [];
    fixture.componentInstance.quakeSelected.subscribe(id => picked.push(id));
    dot('shallow').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    const { x, y } = center(dot('deep'));
    const near = { bubbles: true, clientX: x + 14, clientY: y };
    const map = host.querySelector('.leaflet-container')!;
    map.dispatchEvent(new MouseEvent('click', near));
    map.dispatchEvent(new MouseEvent('click', { ...near, clientX: x + 60 }));
    expect(picked).toEqual(['shallow', 'deep']);
  });

  it('is a still picture as a locator', async () => {
    const still = TestBed.createComponent(QuakeMapComponent);
    const el: HTMLElement = still.nativeElement;
    el.style.cssText = 'block-size: 200px; inline-size: 300px';
    document.body.appendChild(el);
    try {
      still.componentRef.setInput('locator', true);
      still.componentRef.setInput('quakes', quakes.slice(0, 1));
      still.componentRef.setInput('selectedId', 'shallow');
      await still.whenStable();
      expect(el.querySelectorAll('.quake-dot').length).toBe(1);
      expect(el.querySelector('.quake-ring--blue')).toBeTruthy();
      expect(el.querySelector('.leaflet-control-zoom')).toBeNull();
    } finally {
      still.destroy();
      el.remove();
    }
  });

  it('redraws when the filters change', async () => {
    fixture.componentRef.setInput('quakes', quakes.slice(2));
    await fixture.whenStable();
    // The one left, and the latest, which stays whatever the filters.
    expect(dots().length).toBe(2);
  });

  it('keeps the drawn circles when a refresh brings the same events back', async () => {
    const before = dots();
    const target = host.querySelector('.quake-latest');
    fixture.componentRef.setInput('quakes', quakes.map(q => ({ ...q, felt: 12 })));
    fixture.componentRef.setInput('latest', { ...latest });
    await fixture.whenStable();
    expect(dots()).toEqual(before);
    expect(dots().every((d, i) => d === before[i])).toBe(true);
    expect(host.querySelector('.quake-latest')).toBe(target);
  });

  it('redraws when USGS revises a magnitude', async () => {
    const before = dot('shallow').getAttribute('d');
    fixture.componentRef.setInput('quakes', quakes.map(q => (q.id === 'shallow' ? { ...q, mag: 5.9 } : q)));
    await fixture.whenStable();
    expect(dot('shallow').getAttribute('d')).not.toBe(before);
    expect(dot('intermediate').classList).toContain('is-selected');
  });

  it('renders USGS place names as text, never as HTML', async () => {
    fixture.componentRef.setInput('latest', null);
    fixture.componentRef.setInput('quakes', [quake('x', { place: '<img src=x onerror=alert(1)>' })]);
    await fixture.whenStable();
    dots()[0].dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    expect(host.querySelector('.map-tooltip')?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(host.querySelector('img[src="x"]')).toBeNull();
  });
});
