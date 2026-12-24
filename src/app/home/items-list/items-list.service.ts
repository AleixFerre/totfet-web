import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  catchError,
  combineLatest,
  forkJoin,
  map,
  of,
  tap,
  throwError,
} from 'rxjs';
import { LOCAL_STORAGE_KEYS, url } from '../../shared/globals';
import {
  Category,
  flatGroup,
  groupItems,
  sortCategories,
} from './category.model';
import { Item } from './items.model';

@Injectable({
  providedIn: 'root',
})
export class ItemsListService {
  private _items: BehaviorSubject<Item[]> = new BehaviorSubject<Item[]>([]);
  private _search: BehaviorSubject<string> = new BehaviorSubject<string>('');
  private _categories = new BehaviorSubject<Category[]>([]);
  /** Grouped unless it was turned off on this device. */
  private _grouped = new BehaviorSubject<boolean>(
    localStorage.getItem(LOCAL_STORAGE_KEYS.GROUP_BY_CATEGORY) !== 'false',
  );

  public categories = this._categories.asObservable();
  public grouped = this._grouped.asObservable();

  public items = combineLatest([
    this._items.asObservable(),
    this._search.asObservable(),
  ]).pipe(
    map(([items, search]) =>
      items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase())),
    ),
  );

  public openItems = this.items.pipe(
    map((items) => items.filter((i) => !i.closed)),
  );
  public closedItems = this.items.pipe(
    map((items) => items.filter((i) => i.closed)),
  );

  public openGroups = combineLatest([
    this.openItems,
    this._categories,
    this._grouped,
  ]).pipe(
    map(([items, categories, grouped]) =>
      grouped ? groupItems(items, categories) : flatGroup(items),
    ),
  );

  public isLoading = true;

  public get hasNothingToShow(): boolean {
    return this.isLoading && this._items.value.length === 0;
  }

  constructor(private http: HttpClient) {}

  public getAllItemNames(): string[] {
    return Array.from(new Set(this._items.value.map((i) => i.name)));
  }

  public setSearchValue(searchValue: string) {
    this._search.next(searchValue);
  }

  public refreshItems(): void {
    this.isLoading = true;
    forkJoin({
      items: this.http.get<Item[]>(`${url}/items`),
      // The list is still usable without its categories.
      categories: this.http
        .get<Category[]>(`${url}/categories`)
        .pipe(catchError(() => of([]))),
    }).subscribe(({ items, categories }) => {
      this.isLoading = false;
      this._categories.next(sortCategories(categories));
      this._items.next(items);
    });
  }

  public setGrouped(grouped: boolean): void {
    localStorage.setItem(LOCAL_STORAGE_KEYS.GROUP_BY_CATEGORY, String(grouped));
    this._grouped.next(grouped);
  }

  public isCategoryNameTaken(name: string, exceptId?: number): boolean {
    return this._categories.value.some(
      (c) => c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase(),
    );
  }

  public addCategory(name: string): Observable<Category> {
    return this.http.post<Category>(`${url}/categories`, { name }).pipe(
      tap((category) => {
        this._categories.next(
          sortCategories([...this._categories.value, category]),
        );
      }),
    );
  }

  public renameCategory(id: number, name: string): Observable<Category> {
    return this.http.put<Category>(`${url}/categories`, { id, name }).pipe(
      tap((category) => {
        this._categories.next(
          sortCategories(
            this._categories.value.map((c) => (c.id === id ? category : c)),
          ),
        );
      }),
    );
  }

  /** The items in the category are kept, without one. */
  public removeCategory(id: number): Observable<void> {
    return this.http.delete<void>(`${url}/categories/${id}`).pipe(
      tap(() => {
        this._categories.next(
          this._categories.value.filter((c) => c.id !== id),
        );
        this._items.next(
          this._items.value.map((i) =>
            i.categoryId === id ? { ...i, categoryId: null } : i,
          ),
        );
      }),
    );
  }

  public addItem(item: Partial<Item>): Observable<Item> {
    this.isLoading = true;

    const itemFound = this._items.value.find((i) => i.name === item.name);

    if (!itemFound) {
      return this.http.post<Item>(`${url}/items`, item).pipe(
        tap((newItem) => {
          this._items.next([...this._items.value, newItem]);
          this.isLoading = false;
        }),
      );
    }

    // Adding an existing item without picking a category keeps the one it has.
    item = { ...item, categoryId: item.categoryId ?? itemFound.categoryId };

    if (itemFound.closed) {
      return this.editItem({ ...item, id: itemFound.id });
    }

    return this.editItem({
      ...item,
      amount: (item.amount ?? 0) + itemFound.amount,
      id: itemFound.id,
    });
  }

  public editItem(item: Partial<Item>): Observable<Item> {
    this.isLoading = true;
    return this.http.put<Item>(`${url}/items`, item).pipe(
      tap((newItem) => {
        const list = [...this._items.value];
        const index = list.findIndex((i) => i.id === item.id);
        list[index] = newItem;
        this._items.next(list);
        this.isLoading = false;
      }),
    );
  }

  public removeClosed(): Observable<void> {
    this.isLoading = true;
    return this.http.delete<void>(`${url}/items/closed`).pipe(
      tap(() => {
        this._items.next(this._items.value.filter((i) => !i.closed));
        this.isLoading = false;
      }),
    );
  }

  public removeItem(item: Item): Observable<void> {
    this.isLoading = true;
    return this.http.delete<void>(`${url}/items/${item.id}`).pipe(
      tap(() => {
        const list = [...this._items.value];
        const index = list.findIndex((i) => i.id === item.id);
        list.splice(index, 1);
        this._items.next(list);
        this.isLoading = false;
      }),
    );
  }

  public closeItem(itemId: number): Observable<void> {
    if (!this.setClosed(itemId, true)) {
      return throwError(() => new Error(`No such item: ${itemId}`));
    }

    return this.http.post<void>(`${url}/items/close`, { id: itemId }).pipe(
      catchError((err) => {
        // Re-resolve the item instead of re-emitting the snapshot taken before
        // the request: a refresh or an add that landed in between would
        // otherwise be wiped out by the revert.
        this.setClosed(itemId, false);
        return throwError(() => err);
      }),
    );
  }

  private setClosed(itemId: number, closed: boolean): boolean {
    const list = this._items.value;
    const index = list.findIndex((item) => item.id === itemId);

    if (index === -1) {
      return false;
    }

    const next = [...list];
    next[index] = { ...next[index], closed };
    this._items.next(next);
    return true;
  }
}
