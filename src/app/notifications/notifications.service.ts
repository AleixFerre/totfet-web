import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SwPush } from '@angular/service-worker';
import { catchError, firstValueFrom, of } from 'rxjs';
import { SessionService } from '../auth/session.service';
import { url } from '../shared/globals';
import { handlesErrors } from '../shared/http-errors';

/**
 * The notifications of this device, about what others add and buy. The browser
 * holds the subscription, and the server ties it to the session.
 */
@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private http = inject(HttpClient);
  private push = inject(SwPush);
  private session = inject(SessionService);

  /** On iPhone, only once the app is installed. */
  readonly isSupported =
    this.push.isEnabled && 'Notification' in window && 'PushManager' in window;
  private subscription = toSignal(
    this.isSupported
      ? this.push.subscription.pipe(catchError(() => of(null)))
      : of(null),
    { initialValue: null },
  );
  /** What it is being changed to. */
  private target = signal<boolean | null>(null);
  readonly isBusy = computed(() => this.target() !== null);
  readonly isOn = computed(
    () => this.target() ?? this.subscription() !== null,
  );

  start(): void {
    if (!this.isSupported) return;

    this.session.session.subscribe(async (session) => {
      const subscription = await firstValueFrom(this.push.subscription);
      if (!subscription || this.session.token !== session?.token) return;
      if (session) {
        // The browser may have renewed it, or the session may be a new one.
        this.save(subscription).catch(() => {});
      } else {
        // Whoever logs in next has to turn them on again.
        this.push.unsubscribe().catch(() => {});
      }
    });
  }

  /** Must be called from a tap. Returns false if the browser blocks them. */
  async turnOn(): Promise<boolean> {
    return this.change(true, async () => {
      // First of all: Safari only asks right after the tap.
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return false;

      const { key } = await firstValueFrom(
        this.http.get<{ key: string | null }>(`${url}/notifications/key`, {
          context: handlesErrors(),
        }),
      );
      if (!key) throw new Error('Notifications are off in the server');
      const subscription = await this.push.requestSubscription({
        serverPublicKey: key,
      });
      try {
        await this.save(subscription);
      } catch (error) {
        await this.push.unsubscribe();
        throw error;
      }
      return true;
    });
  }

  async turnOff(): Promise<void> {
    await this.change(false, async () => {
      await firstValueFrom(
        this.http.delete(`${url}/notifications/subscription`, {
          context: handlesErrors(),
        }),
      );
      await this.push.unsubscribe();
    });
  }

  private async change<T>(
    target: boolean,
    apply: () => Promise<T>,
  ): Promise<T> {
    this.target.set(target);
    try {
      return await apply();
    } finally {
      this.target.set(null);
    }
  }

  private async save(subscription: PushSubscription): Promise<void> {
    await firstValueFrom(
      this.http.put(
        `${url}/notifications/subscription`,
        subscription.toJSON(),
        { context: handlesErrors() },
      ),
    );
  }
}
