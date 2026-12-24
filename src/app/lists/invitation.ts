import { ParamMap } from '@angular/router';
import { LIST_NAME_MAX_LENGTH, List } from '../shared/list.model';

/** What it takes to join a list. */
export interface Invitation {
  id: number;
  /** Random, and only meant to travel inside links: users never see it. */
  code: string;
}

/**
 * Like the QR of a Wi-Fi network, it lets in whoever has it. The code goes in
 * the fragment, which browsers don't send to the server that hosts the app.
 */
export function invitationUrl(
  list: List,
  code: string,
  origin = location.origin
): string {
  const params = new URLSearchParams({ list: String(list.id), name: list.name });
  return `${origin}/join?${params}#${code}`;
}

/**
 * Null if the link can't be an invitation. Anyone can write one, so the name is
 * only good to be shown until the server confirms it.
 */
export function parseInvitation(
  params: ParamMap,
  fragment: string | null
): (Invitation & { name: string }) | null {
  const id = params.get('list') ?? '';
  const code = fragment ?? '';
  if (!/^[1-9]\d{0,9}$/.test(id)) return null;
  if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(code)) return null;

  const name = (params.get('name') ?? '').trim().slice(0, LIST_NAME_MAX_LENGTH);
  return { id: Number(id), code, name };
}
