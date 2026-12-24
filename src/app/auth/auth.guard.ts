import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { SessionService } from './session.service';

/** The login page, set to come back to `returnUrl` afterwards. */
export function loginUrl(router: Router, returnUrl: string): UrlTree {
  return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
}

export const authGuard: CanActivateFn = (_route, state) =>
  inject(SessionService).token ? true : loginUrl(inject(Router), state.url);

export const loggedOutGuard: CanActivateFn = () =>
  inject(SessionService).token ? inject(Router).createUrlTree(['/home']) : true;
