import { Directive, effect, model } from '@angular/core';
import { onBack } from './on-back';

/** Going back closes the drawer. It shares the `[(visible)]` of the drawer. */
@Directive({ selector: 'p-drawer' })
export class DrawerBackDirective {
  readonly visible = model(false);

  constructor() {
    effect((onCleanup) => {
      if (this.visible()) onCleanup(onBack(() => this.visible.set(false)));
    });
  }
}
