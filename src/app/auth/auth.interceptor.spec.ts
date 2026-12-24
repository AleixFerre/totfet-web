import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MessageService } from '@openng/optimus-ui/api';
import { ListsService } from '../lists/lists.service';
import { url } from '../shared/globals';
import { authGuard } from './auth.guard';
import { authInterceptor } from './auth.interceptor';
import { SessionService } from './session.service';

@Component({ template: '' })
class PageComponent {}

const session = (token: string) => ({ token, user: { id: 1, name: 'anna' } });

function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'login', component: PageComponent },
        { path: 'join', component: PageComponent, canActivate: [authGuard] },
      ]),
      provideHttpClient(withInterceptors([authInterceptor])),
      provideHttpClientTesting(),
      MessageService,
    ],
  });
  return {
    http: TestBed.inject(HttpClient),
    backend: TestBed.inject(HttpTestingController),
    router: TestBed.inject(Router),
    session: TestBed.inject(SessionService),
    lists: TestBed.inject(ListsService),
  };
}

const UNAUTHORIZED = { status: 401, statusText: '' };

describe('authInterceptor', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('session', JSON.stringify(session('t1')));
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('sends the session and the list to the backend', () => {
    const { http, backend, lists } = setup();
    lists.select({ id: 7, name: 'casa' });

    http.get(`${url}/items`).subscribe();

    const { headers } = backend.expectOne(`${url}/items`).request;
    expect(headers.get('Authorization')).toBe('Bearer t1');
    expect(headers.get('X-List-Id')).toBe('7');
  });

  it('does not send the list to /lists, which would fail once it is not theirs', () => {
    const { http, backend, lists } = setup();
    lists.select({ id: 7, name: 'casa' });

    http.get(`${url}/lists`).subscribe();

    const { headers } = backend.expectOne(`${url}/lists`).request;
    expect(headers.get('Authorization')).toBe('Bearer t1');
    expect(headers.has('X-List-Id')).toBe(false);
  });

  it('does not send anything to other servers', () => {
    const { http, backend, lists } = setup();
    lists.select({ id: 7, name: 'casa' });

    for (const other of ['https://example.com/items', `${url}.example.com/items`]) {
      http.get(other).subscribe();
      const { headers } = backend.expectOne(other).request;
      expect(headers.has('Authorization')).toBe(false);
      expect(headers.has('X-List-Id')).toBe(false);
    }
  });

  it('drops the session on a 401 and remembers the page', async () => {
    const { http, backend, router, session } = setup();
    await router.navigateByUrl('/join?list=3&name=casa');

    http.get(`${url}/lists`).subscribe({ error: () => {} });
    backend.expectOne(`${url}/lists`).flush({}, UNAUTHORIZED);

    expect(session.token).toBeUndefined();
    expect(localStorage.getItem('session')).toBeNull();
    await vi.waitFor(() => expect(router.url).toContain('/login'));
    expect(router.parseUrl(router.url).queryParams['returnUrl']).toBe(
      '/join?list=3&name=casa'
    );
  });

  it('keeps the current session when the 401 is for an older one', () => {
    const { http, backend, session: service } = setup();
    http.get(`${url}/lists`).subscribe({ error: () => {} });
    const late = backend.expectOne(`${url}/lists`);

    service.logOut();
    service.logIn('anna', 'secret').subscribe();
    backend
      .expectOne({ method: 'POST', url: `${url}/sessions` })
      .flush(session('t2'));
    late.flush({}, UNAUTHORIZED);

    expect(service.token).toBe('t2');
    expect(localStorage.getItem('session')).toContain('t2');
  });
});
