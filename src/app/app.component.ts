import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { HazeDashboardComponent } from './haze/haze-dashboard.component';
import { QuakePageComponent } from './quakes/quake-page.component';
import { Navigation } from './shared/navigation';

@Component({
  selector: 'app-root',
  imports: [HazeDashboardComponent, QuakePageComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  protected readonly nav = inject(Navigation);
}
