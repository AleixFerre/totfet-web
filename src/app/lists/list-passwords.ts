import { LOCAL_STORAGE_KEYS } from '../shared/globals';

/**
 * The list passwords typed on this device, kept so that they can be shown when
 * sharing a list. The server only has their hashes. They are deleted on logout.
 */
function read(): Record<string, string> {
  try {
    const stored = JSON.parse(
      localStorage.getItem(LOCAL_STORAGE_KEYS.LIST_PASSWORDS) ?? '{}',
    );
    return stored && typeof stored === 'object' ? stored : {};
  } catch {
    return {};
  }
}

function write(passwords: Record<string, string>): void {
  localStorage.setItem(
    LOCAL_STORAGE_KEYS.LIST_PASSWORDS,
    JSON.stringify(passwords),
  );
}

export const listPasswords = {
  get(listId: number): string | undefined {
    return read()[listId];
  },

  remember(listId: number, password: string): void {
    write({ ...read(), [listId]: password });
  },

  forget(listId: number): void {
    const { [listId]: _, ...others } = read();
    write(others);
  },

  clear(): void {
    localStorage.removeItem(LOCAL_STORAGE_KEYS.LIST_PASSWORDS);
  },
};
