import { DestroyRef, Injectable, Signal, inject, signal } from '@angular/core';

/** ACME's compact window class: phones, and anything else under 640px wide. */
const COMPACT = '(max-width: 639.98px)';

/**
 * Whether the window is compact. Phones get different markup, not just a
 * narrower layout (lists instead of tables, details as their own screen), so
 * templates need to know; plain restyling stays in media queries.
 */
@Injectable({ providedIn: 'root' })
export class Viewport {
  readonly compact: Signal<boolean>;

  constructor() {
    const query = matchMedia(COMPACT);
    const compact = signal(query.matches);
    const update = () => compact.set(query.matches);
    query.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', update));
    this.compact = compact.asReadonly();
  }
}
