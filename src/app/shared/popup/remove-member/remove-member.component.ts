import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DynamicDialogRef } from '@openng/optimus-ui/dynamicdialog';

/** The name of the member is in the dialog's own `header`, set by the opener. */
@Component({
    selector: 'app-remove-member',
    imports: [ButtonModule],
    templateUrl: './remove-member.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './remove-member.component.scss'
})
export class RemoveMemberComponent {
  constructor(private dialogRef: DynamicDialogRef) {}

  onNoClick(): void {
    this.dialogRef.close(false);
  }

  onYesClick(): void {
    this.dialogRef.close(true);
  }
}
