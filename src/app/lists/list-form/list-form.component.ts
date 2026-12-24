import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { MessageService } from '@openng/optimus-ui/api';
import {
  Credentials,
  CredentialsFormComponent,
} from '../../shared/credentials-form/credentials-form.component';
import { errorMessage } from '../../shared/http-errors';
import { List } from '../../shared/list.model';
import { ListsService } from '../lists.service';

/** Creates a list or joins one, and selects it. */
@Component({
    selector: 'app-list-form',
    imports: [CredentialsFormComponent],
    templateUrl: './list-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './list-form.component.scss'
})
export class ListFormComponent {
  @Input({ required: true }) mode!: 'create' | 'join';
  /** The id of the list to join, when it comes from an invitation. */
  @Input() invitedTo?: number;
  /** The password that came with the invitation, if any. */
  @Input() password = '';
  @Output() done = new EventEmitter<void>();

  isBusy = false;
  error?: string;

  constructor(
    private lists: ListsService,
    private messageService: MessageService
  ) {}

  submit({ name, password }: Credentials) {
    this.isBusy = true;
    this.error = undefined;

    const request =
      this.mode === 'create'
        ? this.lists.create(name, password)
        : this.lists.join(
            this.invitedTo === undefined ? { name } : { id: this.invitedTo },
            password
          );

    request.subscribe({
      next: (list) => this.finish(list),
      error: (err: HttpErrorResponse) => {
        this.isBusy = false;
        this.error = errorMessage(err, {
          403:
            this.invitedTo === undefined
              ? 'El nom o la contrasenya de la llista no són correctes.'
              : 'La contrasenya no és correcta, o la llista ja no existeix.',
        });
      },
    });
  }

  private finish(list: List) {
    this.messageService.add({
      severity: 'success',
      detail:
        this.mode === 'create'
          ? `Llista "${list.name}" creada correctament`
          : `T'has unit a la llista "${list.name}"`,
      life: 5000,
    });
    this.done.emit();
  }
}
