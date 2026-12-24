import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { ToastModule } from '@openng/optimus-ui/toast';
import { NotificationsService } from './notifications/notifications.service';
import { OLD_LOCAL_STORAGE_KEYS } from './shared/globals';
import { KeyboardService } from './shared/keyboard.service';
import { UpdateService } from './update/update.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './app.component.scss',
    imports: [RouterOutlet, ButtonModule, ToastModule]
})
export class AppComponent {
  readonly updates = inject(UpdateService);
  private notifications = inject(NotificationsService);
  private keyboard = inject(KeyboardService);

  constructor() {
    OLD_LOCAL_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    this.updates.start();
    this.notifications.start();
    this.keyboard.start();
  }
}
