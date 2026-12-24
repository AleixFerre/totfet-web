import { Injectable, Type } from '@angular/core';
import {
  DialogService,
  DynamicDialogConfig,
  DynamicDialogRef,
} from '@openng/optimus-ui/dynamicdialog';
import { onBack } from './on-back';

/** Going back closes its dialogs, without accepting them. */
@Injectable()
export class BackDialogService extends DialogService {
  override open<T, D = any, I extends Record<string, any> = {}>(
    component: Type<T>,
    config: DynamicDialogConfig<D, I>
  ): DynamicDialogRef<T> | null {
    const ref = super.open<T, D, I>(component, config);
    if (ref) {
      const release = onBack(() => ref.close());
      ref.onClose.subscribe({ next: release, complete: release });
      ref.onDestroy.subscribe(release);
    }
    return ref;
  }
}
