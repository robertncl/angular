import { Location } from '@angular/common';
import { SpyLocation, provideLocationMocks } from '@angular/common/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Navigation, pageFromPath } from './navigation';
import { SiteHeaderComponent } from './site-header.component';
import { TabBarComponent } from './tab-bar.component';

describe('pageFromPath', () => {
  it('maps /earthquakes to the earthquake page, with or without a query or trailing slash', () => {
    expect(pageFromPath('/earthquakes')).toBe('quakes');
    expect(pageFromPath('/earthquakes/')).toBe('quakes');
    expect(pageFromPath('/earthquakes?period=decade&event=us6000ucij')).toBe('quakes');
    expect(pageFromPath('/app/earthquakes')).toBe('quakes');
  });

  it('shows the haze page for the root and anything unknown', () => {
    expect(pageFromPath('')).toBe('haze');
    expect(pageFromPath('/')).toBe('haze');
    expect(pageFromPath('/?city=singapore')).toBe('haze');
    expect(pageFromPath('/elsewhere')).toBe('haze');
    expect(pageFromPath('/?next=/earthquakes')).toBe('haze');
  });
});

describe('Navigation', () => {
  let location: SpyLocation;

  function setup(path: string): Navigation {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideLocationMocks()] });
    location = TestBed.inject(Location) as SpyLocation;
    location.setInitialPath(path);
    return TestBed.inject(Navigation);
  }

  it('starts on the page the URL names', () => {
    expect(setup('/earthquakes').page()).toBe('quakes');
  });

  it('pushes a history entry and asks the new page to take focus, once', () => {
    const nav = setup('/?city=singapore');
    nav.go('quakes');
    expect(nav.page()).toBe('quakes');
    expect(location.path()).toBe('/earthquakes');
    expect(nav.takeFocusRequest()).toBe(true);
    expect(nav.takeFocusRequest()).toBe(false);
  });

  it('does nothing when already on the page', () => {
    const nav = setup('/earthquakes');
    nav.go('quakes');
    expect(location.urlChanges).toEqual([]);
    expect(nav.takeFocusRequest()).toBe(false);
  });

  it('follows Back and Forward', () => {
    const nav = setup('/');
    nav.go('quakes');
    location.back();
    expect(nav.page()).toBe('haze');
    location.forward();
    expect(nav.page()).toBe('quakes');
  });
});

describe('SiteHeaderComponent', () => {
  function render(path: string) {
    TestBed.configureTestingModule({
      imports: [SiteHeaderComponent],
      providers: [provideZonelessChangeDetection(), provideLocationMocks()]
    });
    (TestBed.inject(Location) as SpyLocation).setInitialPath(path);
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    return fixture;
  }

  function links(el: HTMLElement): HTMLAnchorElement[] {
    return Array.from(el.querySelectorAll<HTMLAnchorElement>('nav a'));
  }

  it('links every section and marks the current one', () => {
    const el: HTMLElement = render('/earthquakes').nativeElement;
    expect(el.querySelector('nav')!.getAttribute('aria-label')).toBe('Sections');
    expect(links(el).map(a => [a.textContent!.trim(), a.getAttribute('href'), a.getAttribute('aria-current')])).toEqual([
      ['Air quality', '/', null],
      ['Earthquakes', '/earthquakes', 'page']
    ]);
  });

  it('switches page in place on a plain click', async () => {
    const fixture = render('/');
    const nav = TestBed.inject(Navigation);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    links(fixture.nativeElement)[1].dispatchEvent(click);
    await fixture.whenStable();
    expect(click.defaultPrevented).toBe(true);
    expect(nav.page()).toBe('quakes');
    expect(links(fixture.nativeElement)[1].getAttribute('aria-current')).toBe('page');
  });

  it('leaves modified clicks to the browser, for a new tab', () => {
    const fixture = render('/');
    const nav = TestBed.inject(Navigation);
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ctrlKey: true });
    // Stop the real navigation the unprevented click would start.
    fixture.nativeElement.addEventListener('click', (e: Event) => e.preventDefault());
    links(fixture.nativeElement)[1].dispatchEvent(click);
    expect(nav.page()).toBe('haze');
  });

  it('publishes its height for sticky offsets and removes it when destroyed', async () => {
    const fixture = render('/');
    await fixture.whenStable();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(document.documentElement.style.getPropertyValue('--topbar-h')).toMatch(/^\d+px$/);

    // Capacitor injects the status-bar inset, which the bar takes as padding.
    const before = parseInt(document.documentElement.style.getPropertyValue('--topbar-h'), 10);
    fixture.nativeElement.style.paddingBlockStart = '30px';
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(parseInt(document.documentElement.style.getPropertyValue('--topbar-h'), 10)).toBe(before + 30);

    fixture.destroy();
    expect(document.documentElement.style.getPropertyValue('--topbar-h')).toBe('');
  });

  it('swaps the wordmark for a back link on a detail screen', async () => {
    const fixture = render('/?city=singapore');
    fixture.componentRef.setInput('back', { title: 'Cities', label: 'Back to cities' });
    await fixture.whenStable();
    let back = 0;
    fixture.componentInstance.goBack.subscribe(() => back++);
    const button = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.bar__back')!;
    button.click();
    expect(back).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Cities');
  });
});

describe('TabBarComponent', () => {
  it('links the sections and marks the current one', async () => {
    TestBed.configureTestingModule({
      imports: [TabBarComponent],
      providers: [provideZonelessChangeDetection(), provideLocationMocks()]
    });
    const fixture = TestBed.createComponent(TabBarComponent);
    fixture.detectChanges();
    const links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('a'));
    expect(links.map(a => a.getAttribute('aria-current'))).toEqual(['page', null]);
    links[1].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    await fixture.whenStable();
    expect(TestBed.inject(Navigation).page()).toBe('quakes');
    expect(links.map(a => a.getAttribute('aria-current'))).toEqual([null, 'page']);
  });
});
