import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DialogService } from '@openng/optimus-ui/dynamicdialog';
import { FloatLabelModule } from '@openng/optimus-ui/floatlabel';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';
import { ProgressBarModule } from '@openng/optimus-ui/progressbar';
import { filter } from 'rxjs';
import { errorMessage } from '../../shared/http-errors';
import { LIST_NAME_MAX_LENGTH, List, Member } from '../../shared/list.model';
import { RemoveMemberComponent } from '../../shared/popup/remove-member/remove-member.component';
import { ListsService } from '../lists.service';
import { BackDialogService } from '../../shared/back/back-dialog.service';

const message = (err: HttpErrorResponse) =>
  errorMessage(err, { 403: 'Ja no pots gestionar aquesta llista.' });

/** What only the admin of a list can do with it. */
@Component({
    selector: 'app-manage-list',
    imports: [
        FormsModule,
        ButtonModule,
        FloatLabelModule,
        InputTextModule,
        MessageModule,
        ProgressBarModule,
    ],
    providers: [{ provide: DialogService, useClass: BackDialogService }],
    templateUrl: './manage-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './manage-list.component.scss'
})
export class ManageListComponent implements OnInit {
  @Input({ required: true }) list!: List;

  readonly nameMaxLength = LIST_NAME_MAX_LENGTH;

  name = '';
  isRenaming = false;
  renameError?: string;

  /** Undefined until they are loaded. */
  members?: Member[];
  membersError?: string;
  removing?: Member;

  constructor(
    private lists: ListsService,
    private dialogService: DialogService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.name = this.list.name;
    this.loadMembers();
  }

  rename() {
    if (this.isRenaming) return;
    const name = this.name.trim();
    this.renameError = name ? undefined : 'El nom és obligatori';
    if (!name) return;

    this.isRenaming = true;
    this.lists.rename(this.list, name).subscribe({
      next: (list) => {
        this.isRenaming = false;
        this.name = list.name;
        this.messageService.add({
          severity: 'success',
          detail: `Ara la llista es diu "${list.name}"`,
          life: 5000,
        });
      },
      error: (err: HttpErrorResponse) => {
        this.isRenaming = false;
        this.renameError = message(err);
      },
    });
  }

  loadMembers() {
    this.membersError = undefined;
    this.lists.members(this.list).subscribe({
      next: (members) => (this.members = members),
      error: (err: HttpErrorResponse) => (this.membersError = message(err)),
    });
  }

  remove(member: Member) {
    this.dialogService
      .open(RemoveMemberComponent, {
        header: `Treure "${member.name}"?`,
        modal: true,
        dismissableMask: true,
      })
      ?.onClose.pipe(filter((accepted: boolean) => accepted))
      .subscribe(() => {
        this.removing = member;
        this.membersError = undefined;
        this.lists.removeMember(this.list, member).subscribe({
          next: () => {
            this.removing = undefined;
            this.members = this.members?.filter((m) => m !== member);
          },
          error: (err: HttpErrorResponse) => {
            this.removing = undefined;
            this.membersError = message(err);
          },
        });
      });
  }
}
