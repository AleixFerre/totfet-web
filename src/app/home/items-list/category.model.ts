import { Item } from './items.model';

export const CATEGORY_NAME_MAX_LENGTH = 50;

/** Sorted by hue. They include the ones that the server gives to new categories. */
export const CATEGORY_COLORS = [
  '#f87171', '#f9532d', '#fb923c', '#fdba74',
  '#d9a066', '#b08968', '#eab308', '#fef08a',
  '#a3e635', '#65a30d', '#4ade80', '#2dd4bf',
  '#22d3ee', '#a5f3fc', '#38bdf8', '#3b82f6',
  '#818cf8', '#b072ff', '#d8b4fe', '#e879f9',
  '#f472b6', '#ec4899', '#fbcfe8', '#94a3b8',
];

/** The Material Symbols to choose from. With "none", they fill 5 rows of 8. */
export const CATEGORY_ICONS = [
  'nutrition', 'outdoor_grill', 'set_meal', 'local_pizza',
  'egg', 'bakery_dining', 'shelves', 'snowflake',
  'cookie', 'local_drink', 'cleaning_services', 'health_and_beauty',
  'medication', 'stroller', 'pets', 'apparel',
  'kitchen', 'devices', 'chair', 'handyman',
  'menu_book', 'toys', 'sports_soccer', 'coffee',
  'wine_bar', 'icecream', 'cake', 'soup_kitchen',
  'potted_plant', 'redeem', 'shopping_cart', 'lunch_dining',
  'liquor', 'eco', 'local_florist', 'school',
  'fitness_center', 'directions_car', 'home',
];

export interface Category {
  id: number;
  name: string;
  /** The name of a Material Symbol. */
  icon?: string | null;
  /** Like `#4ade80`. Missing in older backends. */
  color?: string;
}

/** A run of cards. The heading is absent when the list is shown flat. */
export interface ItemGroup {
  id: number | null;
  title?: string;
  icon?: string | null;
  color?: string;
  items: Item[];
}

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => a.name.localeCompare(b.name, 'ca'));
}

/**
 * Follows the order of `categories` and skips the empty ones. Items without a
 * category go last; if that is all of them, the list stays flat.
 */
export function groupItems(items: Item[], categories: Category[]): ItemGroup[] {
  const groups: ItemGroup[] = categories
    .map((category) => ({
      id: category.id,
      title: category.name,
      icon: category.icon,
      color: category.color,
      items: items.filter((item) => item.categoryId === category.id),
    }))
    .filter((group) => group.items.length > 0);

  if (groups.length === 0) {
    return flatGroup(items);
  }

  const known = new Set(categories.map((category) => category.id));
  const rest = items.filter(
    (item) => item.categoryId == null || !known.has(item.categoryId),
  );

  return rest.length > 0
    ? [...groups, { id: null, title: 'Sense categoria', items: rest }]
    : groups;
}

export function flatGroup(items: Item[]): ItemGroup[] {
  return items.length > 0 ? [{ id: null, items }] : [];
}
