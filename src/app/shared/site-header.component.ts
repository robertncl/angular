import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, input } from '@angular/core';

import { I18n, LANGUAGES, type LangCode } from '../i18n/i18n';
import { Navigation, type Page } from './navigation';

/**
 * The sticky top bar every page shares: skip link, brand, section nav and the
 * language picker. Pages project their own status and actions into it — an
 * element marked `status` goes before the language picker, anything else after.
 */
@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
  host: { class: 'topbar' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SiteHeaderComponent {
  /** The line under the app name, naming this page's subject. */
  readonly tagline = input.required<string>();

  private readonly i18n = inject(I18n);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly nav = inject(Navigation);
  protected readonly t = this.i18n.t;
  protected readonly lang = this.i18n.lang;
  protected readonly languages = LANGUAGES;
  protected readonly pages: readonly Page[] = ['haze', 'quakes'];

  constructor() {
    afterNextRender(() => this.trackHeight());
  }

  protected go(event: MouseEvent, page: Page): void {
    // Let modified clicks open a new tab or window as usual.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.nav.go(page);
  }

  protected setLanguage(event: Event): void {
    void this.i18n.use((event.target as HTMLSelectElement).value as LangCode);
  }

  protected skipToContent(event: Event): void {
    // A plain #fragment would resolve against <base href> and load the home
    // page without the query, so move focus by hand.
    event.preventDefault();
    document.getElementById('content')?.focus();
  }

  /**
   * Publish the bar's real height as --topbar-h on <html>. It wraps on
   * phones, grows with the Android status-bar inset and with text size, so
   * scroll-padding (scrollIntoView, the skip link, focus scrolling) and
   * sticky columns read it instead of assuming a fixed height.
   */
  private trackHeight(): void {
    const bar = this.el.nativeElement;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => root.style.setProperty('--topbar-h', `${bar.offsetHeight}px`));
    // The border box: Capacitor sets the status-bar inset, which is padding, after load.
    observer.observe(bar, { box: 'border-box' });
    this.destroyRef.onDestroy(() => {
      observer.disconnect();
      root.style.removeProperty('--topbar-h');
    });
  }
}
