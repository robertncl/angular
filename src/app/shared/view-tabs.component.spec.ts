import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ViewTabsComponent } from './view-tabs.component';

describe('ViewTabsComponent', () => {
  it('selects on click and with the arrow, Home and End keys, moving focus along', async () => {
    TestBed.configureTestingModule({ imports: [ViewTabsComponent], providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(ViewTabsComponent);
    const host: HTMLElement = fixture.nativeElement;
    document.body.appendChild(host);
    try {
      fixture.componentRef.setInput('tabs', [
        { id: 'list', label: 'List', count: 3 },
        { id: 'map', label: 'Map' }
      ]);
      fixture.componentRef.setInput('active', 'list');
      fixture.componentRef.setInput('label', 'View');
      fixture.componentRef.setInput('prefix', 'x');
      await fixture.whenStable();
      const tabs = Array.from(host.querySelectorAll<HTMLElement>('[role="tab"]'));
      const selected = () => tabs.map(t => t.getAttribute('aria-selected'));
      const press = async (key: string) => {
        (document.activeElement ?? tabs[0]).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
        await fixture.whenStable();
      };
      expect(selected()).toEqual(['true', 'false']);
      expect(tabs.map(t => t.tabIndex)).toEqual([0, -1]);
      expect(tabs[0].getAttribute('aria-controls')).toBe('x-panel-list');

      tabs[0].focus();
      await press('ArrowRight');
      expect(selected()).toEqual(['false', 'true']);
      expect(document.activeElement).toBe(tabs[1]);
      await press('ArrowRight');
      expect(selected()).toEqual(['true', 'false']);
      await press('End');
      expect(selected()).toEqual(['false', 'true']);
      await press('Home');
      expect(selected()).toEqual(['true', 'false']);
      tabs[1].click();
      expect(fixture.componentInstance.active()).toBe('map');
    } finally {
      host.remove();
    }
  });
});
