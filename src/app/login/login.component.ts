import { HttpErrorResponse } from '@angular/common/http';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from '@openng/optimus-ui/button';
import { MessageModule } from '@openng/optimus-ui/message';
import { TooltipModule } from '@openng/optimus-ui/tooltip';
import { SessionService } from '../auth/session.service';
import {
  Credentials,
  CredentialsFormComponent,
} from '../shared/credentials-form/credentials-form.component';
import { errorMessage } from '../shared/http-errors';

@Component({
    selector: 'app-login',
    imports: [
        ButtonModule,
        MessageModule,
        TooltipModule,
        CredentialsFormComponent,
    ],
    templateUrl: './login.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './login.component.scss'
})
export class LoginComponent {
  readonly returnUrl = this.readReturnUrl();
  readonly isInvited = this.returnUrl.startsWith('/join?');

  isSigningUp = false;
  isBusy = false;
  error?: string;

  constructor(
    private session: SessionService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  toggleSignUp() {
    this.isSigningUp = !this.isSigningUp;
    this.error = undefined;
  }

  submit({ name, password }: Credentials) {
    this.isBusy = true;
    this.error = undefined;

    const request = this.isSigningUp
      ? this.session.signUp(name, password)
      : this.session.logIn(name, password);

    request.subscribe({
      next: () => {
        const target = this.router.parseUrl(this.returnUrl);
        target.fragment = this.route.snapshot.fragment;
        this.router.navigateByUrl(target, { replaceUrl: true });
      },
      error: (err: HttpErrorResponse) => {
        this.isBusy = false;
        this.error = errorMessage(err, {
          401: 'El nom o la contrasenya no són correctes.',
          409: "Aquest nom ja està agafat. Tria'n un altre.",
        });
      },
    });
  }

  /** It comes from the address bar, so only paths inside the app are followed. */
  private readReturnUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl && /^\/(?!\/)/.test(returnUrl) ? returnUrl : '/home';
  }
}
