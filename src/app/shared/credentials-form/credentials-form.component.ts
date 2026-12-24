import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ButtonModule } from '@openng/optimus-ui/button';
import { FloatLabelModule } from '@openng/optimus-ui/floatlabel';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { MessageModule } from '@openng/optimus-ui/message';
import { PasswordModule } from '@openng/optimus-ui/password';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../globals';

export interface Credentials {
  name: string;
  password: string;
}

/** The API's limit for both user and list names. */
const NAME_MAX_LENGTH = 50;

/** Name and password, for either a user or a list. */
@Component({
    selector: 'app-credentials-form',
    imports: [
        ReactiveFormsModule,
        ButtonModule,
        FloatLabelModule,
        InputTextModule,
        MessageModule,
        PasswordModule,
    ],
    templateUrl: './credentials-form.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './credentials-form.component.scss'
})
export class CredentialsFormComponent implements OnChanges, OnInit {
  /** Without a label the name isn't asked for, and comes out empty. */
  @Input() nameLabel?: string;
  @Input() nameAutocomplete = 'off';
  @Input() passwordLabel = 'Contrasenya';
  @Input() initialPassword = '';
  /**
   * `new-password` is also right for the password of a list: it stops the
   * browser from filling in the one of the user's account.
   */
  @Input() passwordAutocomplete = 'new-password';
  /** Applies the rules for new passwords; existing ones may be shorter. */
  @Input() isNewPassword = false;
  @Input({ required: true }) submitLabel!: string;
  @Input() isBusy = false;
  @Input() error?: string;

  @Output() submitted = new EventEmitter<Credentials>();

  readonly minLength = PASSWORD_MIN_LENGTH;
  readonly maxLength = PASSWORD_MAX_LENGTH;

  formGroup = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    password: new FormControl('', { nonNullable: true }),
  });

  ngOnInit() {
    this.formGroup.controls.password.setValue(this.initialPassword);
  }

  ngOnChanges() {
    const { name, password } = this.formGroup.controls;
    name.setValidators(
      this.nameLabel
        ? [
            Validators.required,
            Validators.pattern(/\S/),
            Validators.maxLength(NAME_MAX_LENGTH),
          ]
        : []
    );
    password.setValidators([
      Validators.required,
      Validators.maxLength(PASSWORD_MAX_LENGTH),
      ...(this.isNewPassword ? [Validators.minLength(PASSWORD_MIN_LENGTH)] : []),
    ]);
    name.updateValueAndValidity();
    password.updateValueAndValidity();
  }

  submit() {
    // The button stays enabled so that pressing it shows what is missing.
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid || this.isBusy) return;

    const { name, password } = this.formGroup.getRawValue();
    this.submitted.emit({ name: name.trim(), password });
  }
}
