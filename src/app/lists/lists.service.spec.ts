import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionService } from '../auth/session.service';
import { url } from '../shared/globals';
import { listPasswords } from './list-passwords';
import { ListsService } from './lists.service';

const casa = { id: 1, name: 'casa' };
const feina = { id: 2, name: 'feina' };
const LISTS = { method: 'GET', url: `${url}/lists` };

describe('ListsService', () => {
  let lists: ListsService;
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      'session',
      JSON.stringify({ token: 't1', user: { id: 1, name: 'anna' } })
    );
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    lists = TestBed.inject(ListsService);
    backend = TestBed.inject(HttpTestingController);
  });

  it('selects the remembered list', () => {
    localStorage.setItem('selected-list', '2');
    lists.load();
    backend.expectOne(LISTS).flush([casa, feina]);
    expect(lists.selected).toEqual(feina);
  });

  it('falls back to the first list when the remembered one is gone', () => {
    localStorage.setItem('selected-list', '99');
    lists.load();
    backend.expectOne(LISTS).flush([feina, casa]);
    expect(lists.selected).toEqual(casa);
  });

  it('ignores an answer older than the list that was just joined', () => {
    lists.load();
    const old = backend.expectOne(LISTS);

    lists.join({ id: 2 }, 'secret').subscribe();
    backend.expectOne(`${url}/lists/join`).flush(feina);

    expect(old.cancelled).toBe(true);
    backend.expectOne(LISTS).flush([casa, feina]);
    expect(lists.selected).toEqual(feina);
  });

  it('remembers the password of a list until leaving it', () => {
    lists.create('feina', 'secret-1').subscribe();
    backend.expectOne(`${url}/lists`).flush(feina);
    expect(listPasswords.get(2)).toBe('secret-1');

    lists.leave(feina).subscribe();
    backend.expectOne(`${url}/lists/2/membership`).flush(null);
    expect(listPasswords.get(2)).toBeUndefined();
  });

  it('does not remember a password that was rejected', () => {
    lists.join({ id: 2 }, 'wrong').subscribe({ error: () => {} });
    backend
      .expectOne(`${url}/lists/join`)
      .flush(null, { status: 403, statusText: 'Forbidden' });
    expect(listPasswords.get(2)).toBeUndefined();
  });

  it('forgets every password on logout', () => {
    lists.join({ id: 2 }, 'secret-1').subscribe();
    backend.expectOne(`${url}/lists/join`).flush(feina);

    TestBed.inject(SessionService).logOut();
    expect(localStorage.getItem('list-passwords')).toBeNull();
  });

  it('selects another list after leaving the selected one', () => {
    lists.load();
    backend.expectOne(LISTS).flush([casa, feina]);
    lists.select(feina);

    lists.leave(feina).subscribe();
    backend.expectOne(`${url}/lists/2/membership`).flush(null);

    expect(lists.lists).toEqual([casa]);
    expect(lists.selected).toEqual(casa);
  });

  it('forgets everything when the user logs out', () => {
    lists.load();
    backend.expectOne(LISTS).flush([casa]);
    lists.load();
    const late = backend.expectOne(LISTS);

    TestBed.inject(SessionService).logOut();

    expect(late.cancelled).toBe(true);
    expect(lists.lists).toBeUndefined();
    expect(lists.selected).toBeUndefined();
  });
});
