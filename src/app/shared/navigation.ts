import { Location } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export type Page = 'haze' | 'quakes';

/** Each page's path under <base href>. Anything unknown shows the haze page. */
const PATHS: Record<Page, string> = { haze: '/', quakes: '/earthquakes' };

export function pageFromPath(url: string): Page {
  const path = url.split(/[?#]/)[0].replace(/\/+$/, '');
  return path.endsWith('/earthquakes') || path === 'earthquakes' ? 'quakes' : 'haze';
}

/**
 * Two pages don't need @angular/router: the path picks the page, and
 * history.pushState (via Location) moves between them, so links, reloads and
 * Back all work. The server and the Capacitor WebView both fall back to
 * index.html for unknown paths.
 */
@Injectable({ providedIn: 'root' })
export class Navigation {
  private readonly location = inject(Location);
  private readonly current = signal<Page>(pageFromPath(this.location.path()));
  private focusRequested = false;

  readonly page = this.current.asReadonly();

  constructor() {
    const stop = this.location.onUrlChange(url => this.current.set(pageFromPath(url)));
    inject(DestroyRef).onDestroy(stop);
  }

  /** The href for a page link, resolved against <base href>. */
  href(page: Page): string {
    return this.location.prepareExternalUrl(PATHS[page]);
  }

  /** Show `page`, with a history entry so Back returns. Query parameters belong to the page left behind. */
  go(page: Page): void {
    if (page === this.current()) return;
    this.focusRequested = true;
    this.location.go(PATHS[page]);
    this.current.set(page);
    window.scrollTo({ top: 0 });
  }

  /** Follow a link to `page` in place; modified clicks still open a new tab or window. */
  follow(event: MouseEvent, page: Page): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.go(page);
  }

  /**
   * True once after an in-app navigation, so the arriving page moves focus to
   * its content (as a full page load would reset it) — and not on first load,
   * when focus should stay at the top of the document.
   */
  takeFocusRequest(): boolean {
    const requested = this.focusRequested;
    this.focusRequested = false;
    return requested;
  }
}
