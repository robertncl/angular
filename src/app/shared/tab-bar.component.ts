import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { I18n } from '../i18n/i18n';
import { Navigation } from './navigation';

/** Phones' primary navigation: the top bar's section links, within reach of a thumb. Hidden from 640px. */
@Component({
  selector: 'app-tab-bar',
  template: `
    <nav class="tabbar" [attr.aria-label]="t().nav.label">
      <a [href]="nav.href('haze')" [attr.aria-current]="nav.page() === 'haze' ? 'page' : null" (click)="nav.follow($event, 'haze')">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
          <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
          <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
        </svg>
        {{ t().nav.haze }}
      </a>
      <a [href]="nav.href('quakes')" [attr.aria-current]="nav.page() === 'quakes' ? 'page' : null" (click)="nav.follow($event, 'quakes')">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
        {{ t().nav.quakes }}
      </a>
    </nav>
  `,
  styleUrl: './tab-bar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TabBarComponent {
  protected readonly nav = inject(Navigation);
  protected readonly t = inject(I18n).t;
}
