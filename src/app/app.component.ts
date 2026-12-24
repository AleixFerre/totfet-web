import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastModule } from '@openng/optimus-ui/toast';
import { OLD_LOCAL_STORAGE_KEYS } from './shared/globals';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterOutlet, ToastModule]
})
export class AppComponent {
  constructor() {
    OLD_LOCAL_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  }
}
