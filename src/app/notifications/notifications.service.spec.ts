import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SwPush } from '@angular/service-worker';
import { BehaviorSubject } from 'rxjs';
import { Session, SessionService } from '../auth/session.service';
import { url } from '../shared/globals';
import { NotificationsService } from './notifications.service';

const SESSION: Session = { token: 'abc', user: { id: 1, name: 'anna' } };
const DEVICE = { toJSON: () => ({ endpoint: 'device' }) };
const PUT = { method: 'PUT', url: `${url}/notifications/subscription` };
const tick = () => new Promise((resolve) => setTimeout(resolve));

describe('NotificationsService', () => {
  let service: NotificationsService;
  let http: HttpTestingController;
  let permission: string;
  let session: BehaviorSubject<Session | null>;
  let subscription: BehaviorSubject<typeof DEVICE | null>;
  const unsubscribe = vi.fn(async () => subscription.next(null));

  const setUp = (
    subscribed: boolean,
    current: Session | null = SESSION,
    isEnabled = true,
  ) => {
    permission = 'granted';
    vi.stubGlobal('Notification', { requestPermission: async () => permission });
    vi.stubGlobal('PushManager', {});
    unsubscribe.mockClear();
    session = new BehaviorSubject(current);
    subscription = new BehaviorSubject(subscribed ? DEVICE : null);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: SessionService,
          useValue: {
            session,
            get token() {
              return session.value?.token;
            },
          },
        },
        {
          provide: SwPush,
          useValue: {
            isEnabled,
            subscription,
            unsubscribe,
            requestSubscription: async () => {
              subscription.next(DEVICE);
              return DEVICE;
            },
          },
        },
      ],
    });
    service = TestBed.inject(NotificationsService);
    http = TestBed.inject(HttpTestingController);
    service.start();
  };

  afterEach(() => {
    http.verify();
    vi.unstubAllGlobals();
  });

  it('turns them on', async () => {
    setUp(false);
    expect(service.isOn()).toBe(false);
    const done = service.turnOn();
    expect(service.isOn()).toBe(true);
    expect(service.isBusy()).toBe(true);
    await tick();
    http.expectOne(`${url}/notifications/key`).flush({ key: 'k' });
    await tick();
    const save = http.expectOne(PUT);
    expect(save.request.body).toEqual({ endpoint: 'device' });
    save.flush(null);
    expect(await done).toBe(true);
    expect(service.isOn()).toBe(true);
    expect(service.isBusy()).toBe(false);
  });

  it('stays off when the browser blocks them', async () => {
    setUp(false);
    permission = 'denied';
    expect(await service.turnOn()).toBe(false);
    expect(service.isOn()).toBe(false);
  });

  it('stays off when the server fails', async () => {
    setUp(false);
    const done = service.turnOn();
    await tick();
    http.expectOne(`${url}/notifications/key`).flush({ key: 'k' });
    await tick();
    http.expectOne(PUT).flush(null, { status: 500, statusText: 'x' });
    await expect(done).rejects.toBeTruthy();
    expect(service.isOn()).toBe(false);
  });

  it('turns them off', async () => {
    setUp(true, SESSION);
    await tick();
    http.expectOne(PUT).flush(null);
    const done = service.turnOff();
    http.expectOne({ ...PUT, method: 'DELETE' }).flush(null);
    await done;
    expect(service.isOn()).toBe(false);
  });

  it('turns them off on this device when logging out', async () => {
    setUp(true);
    await tick();
    http.expectOne(PUT).flush(null);
    session.next(null);
    await tick();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('is not supported without a service worker', () => {
    setUp(false, SESSION, false);
    expect(service.isSupported).toBe(false);
    expect(service.isOn()).toBe(false);
  });
});
