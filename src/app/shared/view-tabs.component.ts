import { ChangeDetectionStrategy, Component, ElementRef, inject, input, model } from '@angular/core';

export interface ViewTab {
  id: string;
  label: string;
  count?: number;
}

/**
 * Underline tabs. The page renders the panels: give each the id
 * `<prefix>-panel-<tab id>`, role="tabpanel" and
 * aria-labelledby="<prefix>-tab-<tab id>".
 */
@Component({
  selector: 'app-view-tabs',
  template: `
    <div class="tabs" role="tablist" [attr.aria-label]="label()">
      @for (tab of tabs(); track tab.id) {
        <button
          type="button"
          class="tab"
          role="tab"
          [id]="prefix() + '-tab-' + tab.id"
          [attr.aria-selected]="tab.id === active()"
          [attr.aria-controls]="tab.id === active() ? prefix() + '-panel-' + tab.id : null"
          [attr.tabindex]="tab.id === active() ? 0 : -1"
          (click)="active.set(tab.id)"
          (keydown)="onKey($event)"
        >
          {{ tab.label }}
          @if (tab.count != null) {
            <span class="tab__count">{{ tab.count }}</span>
          }
        </button>
      }
    </div>
  `,
  styleUrl: './view-tabs.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewTabsComponent {
  readonly tabs = input.required<readonly ViewTab[]>();
  readonly active = model.required<string>();
  readonly label = input.required<string>();
  /** Keeps ids unique on the page. */
  readonly prefix = input.required<string>();

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Arrow keys, Home and End move between tabs and select as they go. */
  protected onKey(event: KeyboardEvent): void {
    const ids = this.tabs().map(t => t.id);
    const at = ids.indexOf(this.active());
    const next = {
      ArrowRight: (at + 1) % ids.length,
      ArrowLeft: (at - 1 + ids.length) % ids.length,
      Home: 0,
      End: ids.length - 1
    }[event.key];
    if (next == null) return;
    event.preventDefault();
    this.active.set(ids[next]);
    this.el.nativeElement.querySelectorAll<HTMLElement>('[role="tab"]')[next].focus();
  }
}
