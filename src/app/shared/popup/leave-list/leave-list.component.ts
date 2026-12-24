import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DynamicDialogRef } from '@openng/optimus-ui/dynamicdialog';

/** The name of the list is in the dialog's own `header`, set by the opener. */
@Component({
    selector: 'app-leave-list',
    imports: [ButtonModule],
    templateUrl: './leave-list.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './leave-list.component.scss'
})
export class LeaveListComponent {
  constructor(private dialogRef: DynamicDialogRef) {}

  onNoClick(): void {
    this.dialogRef.close(false);
  }

  onYesClick(): void {
    this.dialogRef.close(true);
  }
}
