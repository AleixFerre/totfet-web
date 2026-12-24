import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnInit,
  ViewChild,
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
import { CredentialsFormComponent } from '../../shared/credentials-form/credentials-form.component';
import { errorMessage } from '../../shared/http-errors';
import { LIST_NAME_MAX_LENGTH, List, Member } from '../../shared/list.model';
import { RemoveMemberComponent } from '../../shared/popup/remove-member/remove-member.component';
import { ListsService } from '../lists.service';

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
        CredentialsFormComponent,
    ],
    providers: [DialogService],
    templateUrl: './manage-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './manage-list.component.scss'
})
export class ManageListComponent implements OnInit {
  @Input({ required: true }) list!: List;

  @ViewChild(CredentialsFormComponent) passwordForm!: CredentialsFormComponent;
  @ViewChild(CredentialsFormComponent, { read: ElementRef })
  passwordElement!: ElementRef<HTMLElement>;

  readonly nameMaxLength = LIST_NAME_MAX_LENGTH;

  name = '';
  isRenaming = false;
  renameError?: string;

  /** Undefined until they are loaded. */
  members?: Member[];
  membersError?: string;
  removing?: Member;
  /** The last one thrown out, until the password is changed. */
  removed?: Member;

  isChangingPassword = false;
  passwordError?: string;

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
    this.lists.update(this.list, { name }).subscribe({
      next: (list) => {
        this.isRenaming = false;
        this.name = list.name;
        this.notify(`Ara la llista es diu "${list.name}"`);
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
            this.removed = member;
            this.members = this.members?.filter((m) => m !== member);
          },
          error: (err: HttpErrorResponse) => {
            this.removing = undefined;
            this.membersError = message(err);
          },
        });
      });
  }

  focusPassword() {
    this.passwordElement.nativeElement.querySelector('input')?.focus();
  }

  changePassword(password: string) {
    this.isChangingPassword = true;
    this.passwordError = undefined;
    this.lists.update(this.list, { password }).subscribe({
      next: () => {
        this.isChangingPassword = false;
        this.removed = undefined;
        this.passwordForm.formGroup.reset();
        this.notify('Contrasenya canviada');
      },
      error: (err: HttpErrorResponse) => {
        this.isChangingPassword = false;
        this.passwordError = message(err);
      },
    });
  }

  private notify(detail: string) {
    this.messageService.add({ severity: 'success', detail, life: 5000 });
  }
}
