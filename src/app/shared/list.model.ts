export const LIST_NAME_MAX_LENGTH = 50;

export interface List {
  id: number;
  name: string;
}

export function sortLists(lists: List[]): List[] {
  return [...lists].sort((a, b) => a.name.localeCompare(b.name, 'ca'));
}
