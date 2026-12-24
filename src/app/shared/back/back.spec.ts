import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DrawerBackDirective } from './drawer-back.directive';
import { onBack } from './on-back';

const watchers: FakeCloseWatcher[] = [];

class FakeCloseWatcher extends EventTarget {
  constructor() {
    super();
    watchers.push(this);
  }
  destroy() {
    watchers.splice(watchers.indexOf(this), 1);
  }
}

@Component({
  imports: [DrawerBackDirective],
  template: '<p-drawer [(visible)]="open" />',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class HostComponent {
  open = true;
}

describe('going back', () => {
  beforeEach(() => {
    watchers.length = 0;
    vi.stubGlobal('CloseWatcher', FakeCloseWatcher);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('closes a drawer, and stops watching once it is closed', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    TestBed.tick();
    expect(watchers).toHaveLength(1);

    watchers[0].dispatchEvent(new Event('close'));
    expect(fixture.componentInstance.open).toBe(false);
    fixture.detectChanges();
    TestBed.tick();
    expect(watchers).toHaveLength(0);
  });

  // Also where going back is not supported.
  it.each([true, false])('closes only the last one with Escape', (supported) => {
    if (!supported) vi.unstubAllGlobals();
    const press = () => {
      const event = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
      document.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const closed: string[] = [];
    const releaseDrawer = onBack(() => closed.push('drawer'));
    const releaseDialog = onBack(() => closed.push('dialog'));

    expect(press()).toBe(true);
    expect(closed).toEqual(['dialog']);
    releaseDialog();
    releaseDialog();
    press();
    expect(closed).toEqual(['dialog', 'drawer']);
    releaseDrawer();
    expect(press()).toBe(false);
  });
});
