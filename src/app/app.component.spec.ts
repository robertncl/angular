import { Location } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SpyLocation, provideLocationMocks } from '@angular/common/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';

import { AppComponent } from './app.component';
import { Navigation } from './shared/navigation';

describe('AppComponent', () => {
  function create(path: string) {
    TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideZonelessChangeDetection(), provideHttpClient(), provideHttpClientTesting(), provideLocationMocks()],
      deferBlockBehavior: DeferBlockBehavior.Manual
    });
    (TestBed.inject(Location) as SpyLocation).setInitialPath(path);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('renders the air-quality dashboard at the root, without a router', () => {
    const fixture = create('/?city=singapore');
    expect(fixture.nativeElement.querySelector('app-haze-dashboard')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('app-quake-page')).toBeNull();
  });

  it('loads the earthquake page at /earthquakes', async () => {
    const fixture = create('/earthquakes');
    expect(fixture.nativeElement.querySelector('app-haze-dashboard')).toBeNull();
    const [block] = await fixture.getDeferBlocks();
    await block.render(DeferBlockState.Complete);
    expect(fixture.nativeElement.querySelector('app-quake-page')).toBeTruthy();
  });

  it('switches pages when navigating', async () => {
    const fixture = create('/');
    TestBed.inject(Navigation).go('quakes');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('app-haze-dashboard')).toBeNull();
    expect(fixture.nativeElement.querySelector('.page-loading, app-quake-page')).toBeTruthy();
  });
});
