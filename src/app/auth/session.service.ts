import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LOCAL_STORAGE_KEYS, url } from '../shared/globals';
import { handlesErrors } from '../shared/http-errors';

export interface User {
  id: number;
  name: string;
}

export interface Session {
  token: string;
  user: User;
}

function readSession(): Session | null {
  try {
    const session = JSON.parse(
      localStorage.getItem(LOCAL_STORAGE_KEYS.SESSION) ?? 'null',
    );
    return typeof session?.token === 'string' && session.user ? session : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class SessionService {
  private _session = new BehaviorSubject<Session | null>(readSession());
  public session = this._session.asObservable();

  public get token(): string | undefined {
    return this._session.value?.token;
  }

  public get user(): User | undefined {
    return this._session.value?.user;
  }

  constructor(private http: HttpClient) {}

  public logIn(name: string, password: string): Observable<Session> {
    return this.start(`${url}/sessions`, name, password);
  }

  public signUp(name: string, password: string): Observable<Session> {
    return this.start(`${url}/users`, name, password);
  }

  /** Logs out of this device even if the server can't be told. */
  public logOut(): void {
    const token = this.token;
    if (!token) return;
    this.http
      .delete(`${url}/sessions`, { context: handlesErrors() })
      .subscribe({ error: () => {} });
    this.drop(token);
  }

  /**
   * Forgets the session with this token. A late 401 may belong to an older
   * session than the current one, or than the one another tab has stored, and
   * must not close those.
   */
  public drop(token: string): void {
    if (readSession()?.token === token) {
      localStorage.removeItem(LOCAL_STORAGE_KEYS.SESSION);
    }
    if (this.token === token) {
      this._session.next(null);
    }
  }

  private start(
    endpoint: string,
    name: string,
    password: string,
  ): Observable<Session> {
    return this.http
      .post<Session>(endpoint, { name, password }, { context: handlesErrors() })
      .pipe(
        tap((session) => {
          localStorage.setItem(
            LOCAL_STORAGE_KEYS.SESSION,
            JSON.stringify(session),
          );
          this._session.next(session);
        }),
      );
  }
}
