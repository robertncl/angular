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
  const latest = quake('latest', { mag: 6.8, sig: 726, lat: -7.73, lon: 127.54 });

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

  it('draws a circle per quake, classed by depth and significance, largest underneath', () => {
    expect(dots().length).toBe(3);
    expect(dot('intermediate').classList).toContain('is-significant');
    expect(dot('deep').classList).not.toContain('is-significant');
    // Later SVG siblings paint on top: the M5.1 sits above the M7.4.
    expect(dot('deep').compareDocumentPosition(dot('shallow')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(dot('deep').getAttribute('d')).not.toBe(dot('shallow').getAttribute('d'));
  });

  it('rings the selected circle in Blue and brings it to the front', () => {
    expect(host.querySelectorAll('.quake-dot.is-selected').length).toBe(1);
    expect(dot('intermediate').classList).toContain('is-selected');
    expect(dots().at(-1)).toBe(dot('intermediate'));
  });

  it('marks the latest significant quake with a labelled target', () => {
    const mark = host.querySelector('.quake-latest')!;
    expect(mark.querySelector('svg.quake-latest__target')).toBeTruthy();
    expect(mark.querySelector('.quake-latest__label')!.textContent).toBe('M6.8');
  });

  it('reports clicks on circles and on the target', () => {
    const picked: string[] = [];
    fixture.componentInstance.quakeSelected.subscribe(id => picked.push(id));
    dot('shallow').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    host.querySelector('.quake-latest')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(picked).toEqual(['shallow', 'latest']);
  });

  it('moves the Blue selection ring', async () => {
    fixture.componentRef.setInput('selectedId', 'latest');
    await fixture.whenStable();
    expect(host.querySelectorAll('.quake-dot.is-selected').length).toBe(0);
    expect(host.querySelector('.quake-latest')!.classList).toContain('is-selected');
  });

  it('redraws when the filters change', async () => {
    fixture.componentRef.setInput('quakes', quakes.slice(2));
    await fixture.whenStable();
    expect(dots().length).toBe(1);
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
    fixture.componentRef.setInput('quakes', [quake('x', { place: '<img src=x onerror=alert(1)>' })]);
    await fixture.whenStable();
    dots()[0].dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    expect(host.querySelector('.map-tooltip')?.textContent).toContain('<img src=x onerror=alert(1)>');
    expect(host.querySelector('img[src="x"]')).toBeNull();
  });
});
