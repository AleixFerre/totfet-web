import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  BehaviorSubject,
  MonoTypeOperatorFunction,
  Observable,
  Subscription,
  catchError,
  combineLatest,
  defer,
  finalize,
  forkJoin,
  map,
  of,
  tap,
  throwError,
} from 'rxjs';
import { ListsService } from '../../lists/lists.service';
import { LOCAL_STORAGE_KEYS, url } from '../../shared/globals';
import { handlesErrors } from '../../shared/http-errors';
import { List } from '../../shared/list.model';
import {
  Category,
  ItemGroup,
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

  /** By the id of the category, for the amounts of its items. */
  public categoryColors = this._categories.pipe(
    map((all) => new Map(all.map((c) => [c.id as number | null, c.color]))),
  );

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

  public openGroups = this.inGroups(this.openItems);
  public closedGroups = this.inGroups(this.closedItems);

  private isBusy = false;
  private listId?: number;
  /** Changes whenever another list is shown, even when coming back to one. */
  private listVersion = 0;
  private loading?: Subscription;
  private reloading?: Subscription;
  private changesOnTheWay = 0;
  private mustReload = false;

  public get isLoading(): boolean {
    return this.isBusy || this.lists.isLoading;
  }

  public get hasNothingToShow(): boolean {
    return this.isLoading && this._items.value.length === 0;
  }

  constructor(
    private http: HttpClient,
    private lists: ListsService,
  ) {
    this.lists.selectedChanges.subscribe((list) => this.showList(list));
  }

  public getAllItemNames(): string[] {
    return Array.from(new Set(this._items.value.map((i) => i.name)));
  }

  public setSearchValue(searchValue: string) {
    this._search.next(searchValue);
  }

  /**
   * Reloads the lists first: the user may have joined or left some on another
   * device. That emits the selected one, which loads its contents.
   */
  public refreshItems(): void {
    this.lists.load();
  }

  private showList(list: List | undefined): void {
    // An answer still on its way could belong to the previous list.
    this.loading?.unsubscribe();
    this.reloading?.unsubscribe();

    if (list?.id !== this.listId) {
      this.listId = list?.id;
      this.listVersion++;
      this._items.next([]);
      this._categories.next([]);
    }

    this.isBusy = list !== undefined;
    if (!list) return;

    this.loading = forkJoin({
      items: this.http.get<Item[]>(`${url}/items`),
      // The list is still usable without its categories.
      categories: this.http
        .get<Category[]>(`${url}/categories`)
        .pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ items, categories }) => {
        this.isBusy = false;
        this._categories.next(sortCategories(categories));
        this._items.next(items);
      },
      // The interceptor has already shown it.
      error: () => (this.isBusy = false),
    });
  }

  /**
   * Loads the selected list again without showing it. It waits for the changes
   * being saved: an answer from before them would undo them on screen.
   */
  public reloadContents(): void {
    if (this.changesOnTheWay > 0) {
      this.mustReload = true;
      return;
    }
    this.mustReload = false;
    this.reloading?.unsubscribe();
    if (this.listId === undefined) return;

    const context = handlesErrors();
    this.reloading = forkJoin({
      items: this.http.get<Item[]>(`${url}/items`, { context }),
      categories: this.http.get<Category[]>(`${url}/categories`, { context }),
    }).subscribe({
      next: ({ items, categories }) => {
        this._categories.next(sortCategories(categories));
        this._items.next(items);
      },
      // What is on screen stays. The next change will try again.
      error: () => {},
    });
  }

  /** Every request that changes the list goes through here: see reloadContents. */
  private saveChange<T>(request: Observable<T>): Observable<T> {
    return defer(() => {
      this.changesOnTheWay++;
      if (this.reloading && !this.reloading.closed) {
        this.reloading.unsubscribe();
        this.mustReload = true;
      }
      return request.pipe(
        finalize(() => {
          this.changesOnTheWay--;
          if (this.mustReload) this.reloadContents();
        }),
      );
    });
  }

  /**
   * Applies the result of a change unless another list has been shown since the
   * request was made. The request itself is not cancelled, so it isn't lost.
   */
  private applyToSameList<T>(
    apply: (value: T) => void,
  ): MonoTypeOperatorFunction<T> {
    const version = this.listVersion;
    return tap((value) => {
      if (version === this.listVersion) apply(value);
    });
  }

  private inGroups(items: Observable<Item[]>): Observable<ItemGroup[]> {
    return combineLatest([items, this._categories, this._grouped]).pipe(
      map(([items, categories, grouped]) =>
        grouped ? groupItems(items, categories) : flatGroup(items),
      ),
    );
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

  public addCategory(
    name: string,
    icon: string | null = null,
    color?: string,
  ): Observable<Category> {
    return this.saveChange(this.http.post<Category>(`${url}/categories`, { name, icon, color })).pipe(
      this.applyToSameList((category) => {
        this._categories.next(
          sortCategories([...this._categories.value, category]),
        );
      }),
    );
  }

  public updateCategory(
    id: number,
    name: string,
    icon: string | null,
    color?: string,
  ): Observable<Category> {
    return this.saveChange(this.http.put<Category>(`${url}/categories`, { id, name, icon, color })).pipe(
      this.applyToSameList((category) => {
        this._categories.next(
          sortCategories(
            this._categories.value.map((c) => (c.id === id ? category : c)),
          ),
        );
      }),
    );
  }

  /** The items in the category are kept, without one. */
  /** Those in the category, bought ones included. */
  public countItems(categoryId: number): number {
    return this._items.value.filter((i) => i.categoryId === categoryId).length;
  }

  public removeCategory(id: number): Observable<void> {
    return this.saveChange(this.http.delete<void>(`${url}/categories/${id}`)).pipe(
      this.applyToSameList(() => {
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
    this.isBusy = true;

    const itemFound = this._items.value.find((i) => i.name === item.name);

    if (!itemFound) {
      return this.saveChange(this.http.post<Item>(`${url}/items`, item)).pipe(
        this.applyToSameList((newItem) => {
          this._items.next([...this._items.value, newItem]);
          this.isBusy = false;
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
    this.isBusy = true;
    return this.saveChange(this.http.put<Item>(`${url}/items`, item)).pipe(
      this.applyToSameList((newItem) => {
        const list = [...this._items.value];
        const index = list.findIndex((i) => i.id === item.id);
        list[index] = newItem;
        this._items.next(list);
        this.isBusy = false;
      }),
    );
  }

  public removeClosed(): Observable<void> {
    this.isBusy = true;
    return this.saveChange(this.http.delete<void>(`${url}/items/closed`)).pipe(
      this.applyToSameList(() => {
        this._items.next(this._items.value.filter((i) => !i.closed));
        this.isBusy = false;
      }),
    );
  }

  public removeItem(item: Item): Observable<void> {
    this.isBusy = true;
    return this.saveChange(this.http.delete<void>(`${url}/items/${item.id}`)).pipe(
      this.applyToSameList(() => {
        const list = [...this._items.value];
        const index = list.findIndex((i) => i.id === item.id);
        list.splice(index, 1);
        this._items.next(list);
        this.isBusy = false;
      }),
    );
  }

  public closeItem(itemId: number): Observable<void> {
    if (!this.setClosed(itemId, true)) {
      return throwError(() => new Error(`No such item: ${itemId}`));
    }

    return this.saveChange(this.http.post<void>(`${url}/items/close`, { id: itemId })).pipe(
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
