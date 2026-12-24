import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { MessageService } from '@openng/optimus-ui/api';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ListsService } from '../lists/lists.service';
import { CLIENT_ID, url } from '../shared/globals';
import { HANDLES_ERRORS, errorMessage } from '../shared/http-errors';
import { loginUrl } from './auth.guard';
import { SessionService } from './session.service';

/**
 * These work without a list, and must not send one: the API rejects any request
 * naming a list the user has left, so sending it to `/lists` would block the
 * very request that finds out.
 */
const ACCOUNT_ROUTES = /^\/(users|sessions|lists|notifications)(\/|$)/;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // The token must never reach another server.
  if (!req.url.startsWith(`${url}/`)) return next(req);

  const session = inject(SessionService);
  const lists = inject(ListsService);
  const router = inject(Router);
  const messageService = inject(MessageService);
  const token = session.token;

  return next(authenticate(req, token, lists.selected?.id)).pipe(
    catchError((err: any) => {
      if (err instanceof HttpErrorResponse) {
        console.error('HTTP error:', err);
        if (!req.context.get(HANDLES_ERRORS)) {
          messageService.add({
            severity: 'error',
            detail: errorMessage(err),
            life: 5000,
          });
        }
        if (err.status === 401) {
          if (token) session.drop(token);
          // Already there when the credentials were wrong, or when another
          // request got the same answer first.
          if (!session.token && !router.url.startsWith('/login')) {
            router.navigateByUrl(loginUrl(router, router.url));
          }
        }
      }
      return throwError(() => err);
    })
  );
};

function authenticate(
  req: HttpRequest<unknown>,
  token?: string,
  listId?: number
): HttpRequest<unknown> {
  if (!token) return req;

  const setHeaders: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    'X-Client-Id': CLIENT_ID,
  };
  if (listId !== undefined && !ACCOUNT_ROUTES.test(req.url.slice(url.length))) {
    setHeaders['X-List-Id'] = String(listId);
  }
  return req.clone({ setHeaders });
}
