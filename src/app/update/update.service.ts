import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

/**
 * Keeps the installed app up to date. The service worker opens the app from its
 * cache, and phones resume an installed app instead of starting it again, so
 * without this an old version can stay for days.
 */
@Injectable({ providedIn: 'root' })
export class UpdateService {
  /** A new version is waiting for the user, who may be in the middle of something. */
  readonly isReady = signal(false);

  private document = inject(DOCUMENT);
  private updates = inject(SwUpdate);
  /** Whether the user has done anything since the app was last opened. */
  private isInUse = false;

  start(): void {
    if (!this.updates.isEnabled) return;

    const use = () => (this.isInUse = true);
    this.document.addEventListener('pointerdown', use, true);
    this.document.addEventListener('keydown', use, true);

    this.updates.versionUpdates.subscribe((event) => {
      if (event.type !== 'VERSION_READY') return;
      if (this.isInUse) {
        this.isReady.set(true);
      } else {
        this.reload();
      }
    });
    // The browser has deleted part of this version, so it can't go on.
    this.updates.unrecoverable.subscribe(() => this.reload());

    this.document.addEventListener('visibilitychange', () => {
      if (this.document.visibilityState !== 'visible') return;
      // A form may have been left half filled to look something up elsewhere.
      if (!this.isReady()) this.isInUse = this.hasText();
      this.check();
    });
    this.check();
  }

  reload(): void {
    this.document.location.reload();
  }

  private check(): void {
    // It fails without a connection. The next time the app is opened will do.
    this.updates.checkForUpdate().catch(() => {});
  }

  private hasText(): boolean {
    return Array.from(this.document.querySelectorAll('input')).some(
      (input) => input.type !== 'radio' && input.type !== 'checkbox' && input.value !== '',
    );
  }
}
