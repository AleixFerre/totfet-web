export const LIST_NAME_MAX_LENGTH = 50;

export interface List {
  id: number;
  name: string;
  /** Whether the user can manage it. Missing in older backends and in invitations. */
  isAdmin?: boolean;
}

export interface Member {
  id: number;
  name: string;
  isAdmin: boolean;
}

export function sortLists(lists: List[]): List[] {
  return [...lists].sort((a, b) => a.name.localeCompare(b.name, 'ca'));
}
