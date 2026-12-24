import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from '@openng/optimus-ui/api';
import { ButtonModule } from '@openng/optimus-ui/button';
import { FloatLabelModule } from '@openng/optimus-ui/floatlabel';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';
import { errorMessage } from '../../shared/http-errors';
import { LIST_NAME_MAX_LENGTH } from '../../shared/list.model';
import { ListsService } from '../lists.service';

/** Creates a list and selects it. */
@Component({
    selector: 'app-create-list',
    imports: [
        FormsModule,
        ButtonModule,
        FloatLabelModule,
        InputTextModule,
        MessageModule,
    ],
    templateUrl: './create-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './create-list.component.scss'
})
export class CreateListComponent {
  @Output() done = new EventEmitter<void>();

  readonly nameMaxLength = LIST_NAME_MAX_LENGTH;
  name = '';
  isBusy = false;
  error?: string;

  constructor(
    private lists: ListsService,
    private messageService: MessageService
  ) {}

  submit() {
    if (this.isBusy) return;
    const name = this.name.trim();
    this.error = name ? undefined : 'El nom és obligatori';
    if (!name) return;

    this.isBusy = true;
    this.lists.create(name).subscribe({
      next: (list) => {
        this.messageService.add({
          severity: 'success',
          detail: `Llista "${list.name}" creada correctament`,
          life: 5000,
        });
        this.done.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.isBusy = false;
        this.error = errorMessage(err);
      },
    });
  }
}
