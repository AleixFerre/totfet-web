import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { SessionService } from './session.service';

/**
 * The login page, set to come back to `returnUrl` afterwards. The fragment may be
 * the password of a list, so it stays a fragment: see `invitationUrl`.
 */
export function loginUrl(router: Router, returnUrl: string): UrlTree {
  const target = router.parseUrl(returnUrl);
  const fragment = target.fragment ?? undefined;
  target.fragment = null;
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: router.serializeUrl(target) },
    fragment,
  });
}

export const authGuard: CanActivateFn = (_route, state) =>
  inject(SessionService).token ? true : loginUrl(inject(Router), state.url);

export const loggedOutGuard: CanActivateFn = () =>
  inject(SessionService).token ? inject(Router).createUrlTree(['/home']) : true;
