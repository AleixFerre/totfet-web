import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subscription,
  filter,
  takeUntil,
  tap,
} from 'rxjs';
import { SessionService } from '../auth/session.service';
import { LOCAL_STORAGE_KEYS, url } from '../shared/globals';
import { handlesErrors } from '../shared/http-errors';
import { List, Member, sortLists } from '../shared/list.model';
import { Invitation } from './invitation';

/** The user's lists, and which of them is on screen. */
@Injectable({ providedIn: 'root' })
export class ListsService {
  /** Undefined until they are loaded for the first time. */
  public lists?: List[];
  public isLoading = false;

  private _selected = new BehaviorSubject<List | undefined>(undefined);
  /** Emits every time the contents of the selected list have to be loaded. */
  public selectedChanges = this._selected.asObservable();

  private loading?: Subscription;
  private loggedOut: Observable<unknown>;

  public get selected(): List | undefined {
    return this._selected.value;
  }

  constructor(
    private http: HttpClient,
    session: SessionService
  ) {
    this.loggedOut = session.session.pipe(filter((current) => !current));
    // Whoever logs in next must not see anything from this user.
    this.loggedOut.subscribe(() => {
      this.loading?.unsubscribe();
      this.isLoading = false;
      this.lists = undefined;
      this._selected.next(undefined);
    });
  }

  public load(): void {
    this.loading?.unsubscribe();
    this.isLoading = true;
    this.loading = this.http.get<List[]>(`${url}/lists`).subscribe({
      next: (lists) => {
        this.isLoading = false;
        this.show(lists);
      },
      // The interceptor has already shown it.
      error: () => (this.isLoading = false),
    });
  }

  public select(list: List): void {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SELECTED_LIST, String(list.id));
    this._selected.next(list);
  }

  /** Shows this list the next time they are loaded, if the user is still in it. */
  public selectOnLoad(id: number): void {
    localStorage.setItem(LOCAL_STORAGE_KEYS.SELECTED_LIST, String(id));
  }

  public create(name: string): Observable<List> {
    return this.http
      .post<List>(
        `${url}/lists`,
        { name },
        { context: handlesErrors() }
      )
      .pipe(
        takeUntil(this.loggedOut),
        tap((list) => this.add(list))
      );
  }

  public join({ id, code }: Invitation): Observable<List> {
    return this.http
      .post<List>(
        `${url}/lists/join`,
        { id, code },
        { context: handlesErrors() }
      )
      .pipe(
        takeUntil(this.loggedOut),
        tap((list) => this.add(list))
      );
  }

  /** Each one lets a single person join, for a limited time. */
  public invite(list: List): Observable<Invitation> {
    return this.http
      .post<Invitation>(`${url}/lists/${list.id}/invitations`, null, {
        context: handlesErrors(),
      })
      .pipe(takeUntil(this.loggedOut));
  }

  public leave(list: List): Observable<void> {
    return this.http.delete<void>(`${url}/lists/${list.id}/membership`).pipe(
      takeUntil(this.loggedOut),
      tap(() => {
        const others = (this.lists ?? []).filter((l) => l.id !== list.id);
        if (this.selected?.id === list.id) {
          this.show(others);
        } else {
          this.lists = others;
        }
        this.reloadIfLoading();
      })
    );
  }

  /** Only for the admin, like the two below. */
  public rename(list: List, name: string): Observable<List> {
    return this.http
      .put<List>(
        `${url}/lists/${list.id}`,
        { name },
        { context: handlesErrors() }
      )
      .pipe(
        takeUntil(this.loggedOut),
        tap((updated) => {
          // In place, because emitting the selected list again reloads its items.
          const current = this.lists?.find((l) => l.id === list.id);
          if (current) Object.assign(current, updated);
          this.lists = this.lists && sortLists(this.lists);
          this.reloadIfLoading();
        })
      );
  }

  public members(list: List): Observable<Member[]> {
    return this.http
      .get<Member[]>(`${url}/lists/${list.id}/members`, {
        context: handlesErrors(),
      })
      .pipe(takeUntil(this.loggedOut));
  }

  public removeMember(list: List, member: Member): Observable<void> {
    return this.http
      .delete<void>(`${url}/lists/${list.id}/members/${member.id}`, {
        context: handlesErrors(),
      })
      .pipe(takeUntil(this.loggedOut));
  }

  private add(list: List) {
    const others = (this.lists ?? []).filter((l) => l.id !== list.id);
    this.lists = sortLists([...others, list]);
    this.select(list);
    this.reloadIfLoading();
  }

  /** The answer on its way was written before the change that was just made. */
  private reloadIfLoading() {
    if (this.isLoading) this.load();
  }

  private show(lists: List[]) {
    this.lists = sortLists(lists);

    const id = Number(localStorage.getItem(LOCAL_STORAGE_KEYS.SELECTED_LIST));
    const chosen = this.lists.find((l) => l.id === id);
    const current = this.lists.find((l) => l.id === this.selected?.id);
    this._selected.next(chosen ?? current ?? this.lists[0]);
  }
}
