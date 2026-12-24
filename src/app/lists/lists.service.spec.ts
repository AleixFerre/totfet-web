import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionService } from '../auth/session.service';
import { url } from '../shared/globals';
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

    lists.join({ id: 2, code: 'c' }).subscribe();
    const join = backend.expectOne(`${url}/lists/join`);
    expect(join.request.body).toEqual({ id: 2, code: 'c' });
    join.flush(feina);

    expect(old.cancelled).toBe(true);
    backend.expectOne(LISTS).flush([casa, feina]);
    expect(lists.selected).toEqual(feina);
  });

  it('creates an invitation every time it is asked for', () => {
    const next = vi.fn();
    lists.invite(casa).subscribe(next);
    backend
      .expectOne({ method: 'POST', url: `${url}/lists/1/invitations` })
      .flush({ id: 1, code: 'c' });
    expect(next).toHaveBeenCalledWith({ id: 1, code: 'c' });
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

  it('renames a list without reloading its items', () => {
    lists.load();
    backend.expectOne(LISTS).flush([{ ...casa }, { ...feina }]);
    const emitted = vi.fn();
    lists.selectedChanges.subscribe(emitted);

    lists.rename(casa, 'zoo').subscribe();
    const put = backend.expectOne({ method: 'PUT', url: `${url}/lists/1` });
    expect(put.request.body).toEqual({ name: 'zoo' });
    put.flush({ id: 1, name: 'zoo', isAdmin: true });

    expect(lists.lists?.map((l) => l.name)).toEqual(['feina', 'zoo']);
    expect(lists.selected?.name).toBe('zoo');
    expect(emitted).toHaveBeenCalledTimes(1);
  });

  it('ignores the answers to an admin that arrive after logging out', () => {
    const next = vi.fn();
    lists.rename(casa, 'zoo').subscribe(next);
    lists.members(casa).subscribe(next);
    lists.removeMember(casa, { id: 5, name: 'pau', isAdmin: false }).subscribe(next);
    const late = [
      backend.expectOne(`${url}/lists/1`),
      backend.expectOne(`${url}/lists/1/members`),
      backend.expectOne({ method: 'DELETE', url: `${url}/lists/1/members/5` }),
    ];

    TestBed.inject(SessionService).logOut();

    expect(late.every((request) => request.cancelled)).toBe(true);
    expect(next).not.toHaveBeenCalled();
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
