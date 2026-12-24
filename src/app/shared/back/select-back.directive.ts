import { Directive, OnDestroy, inject } from '@angular/core';
import { Select } from '@openng/optimus-ui/select';
import { onBack } from './on-back';

/** Going back closes the options, and not the drawer that they are in. */
@Directive({ selector: 'p-select' })
export class SelectBackDirective implements OnDestroy {
  private select = inject(Select);
  private release = () => {};

  constructor() {
    this.select.onShow.subscribe(() => {
      this.release();
      this.release = onBack(() => this.select.hide());
    });
    this.select.onHide.subscribe(() => this.release());
  }

  ngOnDestroy() {
    this.release();
  }
}
