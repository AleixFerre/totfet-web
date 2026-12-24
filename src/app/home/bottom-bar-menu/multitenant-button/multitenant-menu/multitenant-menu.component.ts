import { HttpErrorResponse } from '@angular/common/http';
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
import { ToggleSwitchModule } from '@openng/optimus-ui/toggleswitch';
import { filter, switchMap } from 'rxjs';
import { SessionService } from '../../../../auth/session.service';
import { CreateListComponent } from '../../../../lists/create-list/create-list.component';
import { ListsService } from '../../../../lists/lists.service';
import { ManageListComponent } from '../../../../lists/manage-list/manage-list.component';
import { ShareListComponent } from '../../../../lists/share-list/share-list.component';
import { NotificationsService } from '../../../../notifications/notifications.service';
import { errorMessage } from '../../../../shared/http-errors';
import { List } from '../../../../shared/list.model';
import { LeaveListComponent } from '../../../../shared/popup/leave-list/leave-list.component';
import { BackDialogService } from '../../../../shared/back/back-dialog.service';

type View = 'lists' | 'create' | 'share' | 'manage';

@Component({
    selector: 'app-multitenant-menu',
    imports: [
        RadioButtonModule,
        FormsModule,
        ButtonModule,
        ToggleSwitchModule,
        CreateListComponent,
        ManageListComponent,
        ShareListComponent,
    ],
    providers: [{ provide: DialogService, useClass: BackDialogService }],
    templateUrl: './multitenant-menu.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './multitenant-menu.component.scss'
})
export class MultitenantMenuComponent {
  /** Asks the host drawer to close. */
  @Output() done = new EventEmitter<void>();

  view: View = 'lists';
  /** The list in the share and manage views. */
  opened?: List;

  constructor(
    public lists: ListsService,
    public session: SessionService,
    public notifications: NotificationsService,
    private dialogService: DialogService,
    private messageService: MessageService,
    private router: Router
  ) {}

  get title(): string {
    switch (this.view) {
      case 'create':
        return 'Crear una llista';
      case 'share':
        return `Compartir "${this.opened?.name}"`;
      case 'manage':
        return 'Gestionar la llista';
      default:
        return 'Llistes';
    }
  }

  selectList(list: List) {
    this.lists.select(list);
    this.done.emit();
  }

  open(list: List, view: 'share' | 'manage') {
    this.opened = list;
    this.view = view;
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

  async setNotifications(on: boolean) {
    try {
      if (!on) {
        await this.notifications.turnOff();
      } else if (!(await this.notifications.turnOn())) {
        this.showError('El navegador té bloquejades les notificacions.');
      }
    } catch (err) {
      this.showError(
        err instanceof HttpErrorResponse
          ? errorMessage(err)
          : "No s'han pogut canviar les notificacions."
      );
    }
  }

  private showError(detail: string) {
    this.messageService.add({ severity: 'error', detail, life: 5000 });
  }

  logOut() {
    this.done.emit();
    this.session.logOut();
    this.router.navigate(['/login']);
  }
}
