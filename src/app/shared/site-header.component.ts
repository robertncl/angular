import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, input, output } from '@angular/core';

import { I18n, LANGUAGES, type LangCode } from '../i18n/i18n';
import { Navigation, type Page } from './navigation';

/** On phones, where a pushed detail screen goes back to. */
export interface BackLink {
  /** The screen it returns to, shown as the bar's title. */
  title: string;
  /** The link's accessible name, e.g. "Back to cities". */
  label: string;
}

/**
 * The sticky top bar every page shares: skip link, brand, section links and
 * the language picker. On phones the section links move to the tab bar, and
 * the page's Refresh button to this bar; with `back` set, the bar becomes a
 * detail screen's back link and title.
 */
@Component({
  selector: 'app-site-header',
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
  host: { class: 'topbar' },
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SiteHeaderComponent {
  readonly back = input<BackLink | null>(null);
  /** A refresh is under way. */
  readonly busy = input(false);
  readonly refresh = output<void>();
  readonly goBack = output<void>();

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
   * Publish the bar's real height as --topbar-h on <html>. It grows with the
   * Android status-bar inset and with text size, so scroll-padding
   * (scrollIntoView, the skip link, focus scrolling) reads it instead of
   * assuming a fixed height.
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
