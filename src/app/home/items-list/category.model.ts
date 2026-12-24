import { Item } from './items.model';

export const CATEGORY_NAME_MAX_LENGTH = 50;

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
