import { ParamMap } from '@angular/router';
import { LIST_NAME_MAX_LENGTH, List } from '../shared/list.model';

/** The password is left out on purpose: it has to be given separately. */
export function invitationUrl(list: List, origin = location.origin): string {
  const params = new URLSearchParams({ list: String(list.id), name: list.name });
  return `${origin}/join?${params}`;
}

/**
 * Null if the link doesn't name a list. Anyone can write one, so the name is
 * only good to be shown until the server confirms it.
 */
export function parseInvitation(params: ParamMap): List | null {
  const id = params.get('list') ?? '';
  if (!/^[1-9]\d{0,9}$/.test(id)) return null;

  const name = (params.get('name') ?? '').trim().slice(0, LIST_NAME_MAX_LENGTH);
  return { id: Number(id), name };
}
