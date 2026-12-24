import { TestBed } from '@angular/core/testing';
import { SwUpdate } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { UpdateService } from './update.service';

describe('UpdateService', () => {
  let service: UpdateService;
  let reload: ReturnType<typeof vi.spyOn>;
  const versionUpdates = new Subject<{ type: string }>();
  const checkForUpdate = vi.fn(() => Promise.reject(new Error('offline')));

  const reopen = () => document.dispatchEvent(new Event('visibilitychange'));

  beforeEach(() => {
    checkForUpdate.mockClear();
    TestBed.configureTestingModule({
      providers: [
        {
          provide: SwUpdate,
          useValue: {
            isEnabled: true,
            versionUpdates,
            unrecoverable: new Subject(),
            checkForUpdate,
          },
        },
      ],
    });
    service = TestBed.inject(UpdateService);
    reload = vi.spyOn(service, 'reload').mockImplementation(() => {});
    service.start();
  });

  afterEach(() => (document.body.innerHTML = ''));

  it('looks for a new version every time the app is opened', () => {
    expect(checkForUpdate).toHaveBeenCalledTimes(1);
    reopen();
    expect(checkForUpdate.mock.calls.length).toBeGreaterThan(1);
  });

  it('updates by itself when the app has just been opened', () => {
    document.dispatchEvent(new Event('pointerdown'));
    reopen();
    versionUpdates.next({ type: 'VERSION_READY' });
    expect(reload).toHaveBeenCalled();
  });

  it('asks when the app is in use', () => {
    document.dispatchEvent(new Event('pointerdown'));
    versionUpdates.next({ type: 'VERSION_READY' });
    expect(reload).not.toHaveBeenCalled();
    expect(service.isReady()).toBe(true);
  });

  it('asks when there is a half filled form', () => {
    document.body.innerHTML = '<input value="pa">';
    reopen();
    versionUpdates.next({ type: 'VERSION_READY' });
    expect(reload).not.toHaveBeenCalled();
    expect(service.isReady()).toBe(true);
  });
});
