import { Location } from '@angular/common';
import { Injectable, Injector, Signal, afterNextRender, computed, inject, signal } from '@angular/core';

import { Viewport } from './viewport';

/** Marks history entries this app pushed, so the back link knows Back leads to the list. */
interface PushedState {
  fromList: true;
}

/**
 * On phones a list row opens its detail as a screen of its own, with a history
 * entry: the system Back gesture returns to the list where the reader left it,
 * and a link with the detail in its query opens straight to it. Provided by
 * each page that has one. The detail's title has the id `detail-title`.
 */
@Injectable()
export class DetailScreen {
  private readonly location = inject(Location);
  private readonly injector = inject(Injector);
  private readonly viewport = inject(Viewport);
  /** The URL names a detail. Wider windows show it beside the list, so there it changes nothing. */
  private readonly named = signal(false);
  private listScroll = 0;
  private opener: HTMLElement | null = null;

  readonly open: Signal<boolean> = computed(() => this.viewport.compact() && this.named());

  /** What the URL says on arrival, without moving focus or scrolling. */
  start(named: boolean): void {
    this.named.set(named);
  }

  /** Open the detail that `query` names. */
  push(query: string): void {
    if (!this.open()) {
      this.listScroll = window.scrollY;
      this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    const state: PushedState = { fromList: true };
    this.location.go(this.path(), query, state);
    this.sync(true);
  }

  /** The back link. `listQuery` is the list's own query, for a detail opened from a link. */
  back(listQuery = ''): void {
    if ((this.location.getState() as Partial<PushedState> | null)?.fromList) {
      this.location.back();
    } else {
      this.location.replaceState(this.path(), listQuery);
      this.sync(false);
    }
  }

  /** Follow the URL as it changes, moving scroll and focus with the screen. */
  sync(named: boolean): void {
    const was = this.open();
    this.named.set(named);
    if (this.open() === was) return;
    afterNextRender(
      () => {
        if (this.open()) {
          window.scrollTo({ top: 0 });
          document.getElementById('detail-title')?.focus({ preventScroll: true });
        } else {
          window.scrollTo({ top: this.listScroll });
          this.opener?.focus({ preventScroll: true });
        }
      },
      { injector: this.injector }
    );
  }

  private path(): string {
    return this.location.path().split('?')[0];
  }
}
