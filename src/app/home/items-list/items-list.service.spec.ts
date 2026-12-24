import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ListsService } from '../../lists/lists.service';
import { url } from '../../shared/globals';
import { ItemsListService } from './items-list.service';
import { Item } from './items.model';

const casa = { id: 1, name: 'casa' };
const feina = { id: 2, name: 'feina' };
const ITEMS = { method: 'GET', url: `${url}/items` };
const CATEGORIES = { method: 'GET', url: `${url}/categories` };

const item = (id: number, name: string): Item => ({
  id,
  name,
  amount: 1,
  closed: false,
  list_id: 0,
  categoryId: null,
});

describe('ItemsListService', () => {
  let lists: ListsService;
  let service: ItemsListService;
  let backend: HttpTestingController;
  let items: string[];
  let categories: string[];

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    lists = TestBed.inject(ListsService);
    service = TestBed.inject(ItemsListService);
    backend = TestBed.inject(HttpTestingController);
    service.items.subscribe((all) => (items = all.map((i) => i.name)));
    service.categories.subscribe(
      (all) => (categories = all.map((c) => c.name))
    );
  });

  function answer(name: string) {
    backend.expectOne(ITEMS).flush([item(1, name)]);
    backend.expectOne(CATEGORIES).flush([{ id: 1, name: `${name}-cat` }]);
  }

  it('clears the previous list as soon as another is selected', () => {
    lists.select(casa);
    answer('pa');
    expect([items, categories]).toEqual([['pa'], ['pa-cat']]);

    lists.select(feina);

    expect([items, categories]).toEqual([[], []]);
    expect(service.hasNothingToShow).toBe(true);
  });

  it('ignores the previous list when it arrives late', () => {
    lists.select(casa);
    const lateItems = backend.expectOne(ITEMS);
    const lateCategories = backend.expectOne(CATEGORIES);

    lists.select(feina);
    expect([lateItems.cancelled, lateCategories.cancelled]).toEqual([true, true]);
    answer('paper');

    expect([items, categories]).toEqual([['paper'], ['paper-cat']]);
  });

  it('ignores changes to the previous list that are confirmed late', () => {
    lists.select(casa);
    answer('pa');
    service.addItem({ name: 'llet', amount: 1 }).subscribe();
    service.addCategory('Nevera').subscribe();
    const lateItem = backend.expectOne({ method: 'POST', url: `${url}/items` });
    const lateCategory = backend.expectOne({
      method: 'POST',
      url: `${url}/categories`,
    });

    lists.select(feina);
    // Not cancelled: the change was meant to be saved.
    expect(lateItem.cancelled).toBe(false);
    lateItem.flush(item(5, 'llet'));
    lateCategory.flush({ id: 5, name: 'Nevera' });

    expect([items, categories]).toEqual([[], []]);
    expect(service.isLoading).toBe(true);
    answer('paper');
    expect([items, categories]).toEqual([['paper'], ['paper-cat']]);
  });

  it('groups what is bought too, unless it is turned off', () => {
    let titles: unknown[] = [];
    service.closedGroups.subscribe((all) => (titles = all.map((g) => g.title)));
    lists.select(casa);
    backend
      .expectOne(ITEMS)
      .flush([{ ...item(1, 'pa'), closed: true, categoryId: 1 }, item(2, 'llet')]);
    backend.expectOne(CATEGORIES).flush([{ id: 1, name: 'Forn' }]);
    expect(titles).toEqual(['Forn']);

    service.setGrouped(false);
    expect(titles).toEqual([undefined]);
  });

  it('saves the icon and the color of a category', () => {
    lists.select(casa);
    answer('pa');
    let shown: unknown[] = [];
    service.openGroups.subscribe(([group]) => (shown = [group?.icon, group?.color]));
    let colors = new Map<number | null, string | undefined>();
    service.categoryColors.subscribe((all) => (colors = all));

    service.updateCategory(1, 'Forn', 'bakery_dining', '#d9a066').subscribe();
    const request = backend.expectOne({ method: 'PUT', url: `${url}/categories` });
    expect(request.request.body).toEqual({
      id: 1,
      name: 'Forn',
      icon: 'bakery_dining',
      color: '#d9a066',
    });
    service.editItem({ id: 1, categoryId: 1 }).subscribe();
    backend.expectOne({ method: 'PUT', url: `${url}/items` }).flush({ ...item(1, 'pa'), categoryId: 1 });
    request.flush({ id: 1, name: 'Forn', icon: 'bakery_dining', color: '#d9a066' });

    expect(shown).toEqual(['bakery_dining', '#d9a066']);
    expect(colors.get(1)).toBe('#d9a066');
  });
});
