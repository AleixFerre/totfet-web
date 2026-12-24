import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { RadioButtonModule } from '@openng/optimus-ui/radiobutton';
import { filter, switchMap } from 'rxjs';
import { SessionService } from '../../../../auth/session.service';
import { ListFormComponent } from '../../../../lists/list-form/list-form.component';
import { ListsService } from '../../../../lists/lists.service';
import { ShareListComponent } from '../../../../lists/share-list/share-list.component';
import { List } from '../../../../shared/list.model';
import { LeaveListComponent } from '../../../../shared/popup/leave-list/leave-list.component';

type View = 'lists' | 'create' | 'join' | 'share';

@Component({
    selector: 'app-multitenant-menu',
    imports: [
        RadioButtonModule,
        FormsModule,
        ButtonModule,
        ListFormComponent,
        ShareListComponent,
    ],
    providers: [DialogService],
    templateUrl: './multitenant-menu.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './multitenant-menu.component.scss'
})
export class MultitenantMenuComponent {
  /** Asks the host drawer to close. */
  @Output() done = new EventEmitter<void>();

  view: View = 'lists';
  /** The list in the share view. */
  sharing?: List;

  constructor(
    public lists: ListsService,
    public session: SessionService,
    private dialogService: DialogService,
    private messageService: MessageService,
    private router: Router
  ) {}

  get title(): string {
    switch (this.view) {
      case 'create':
        return 'Crear una llista';
      case 'join':
        return 'Unir-me a una llista';
      case 'share':
        return `Compartir "${this.sharing?.name}"`;
      default:
        return 'Llistes';
    }
  }

  selectList(list: List) {
    this.lists.select(list);
    this.done.emit();
  }

  share(list: List) {
    this.sharing = list;
    this.view = 'share';
  }

  leave(list: List) {
    const ref = this.dialogService.open(LeaveListComponent, {
      header: `Sortir de "${list.name}"?`,
      modal: true,
      dismissableMask: true,
    });

    ref?.onClose
      .pipe(
        filter((accepted: boolean) => accepted),
        switchMap(() => this.lists.leave(list))
      )
      .subscribe(() => {
        this.messageService.add({
          severity: 'success',
          detail: `Has sortit de la llista "${list.name}"`,
          life: 5000,
        });
      });
  }

  logOut() {
    this.done.emit();
    this.session.logOut();
    this.router.navigate(['/login']);
  }
}
