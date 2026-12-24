import { isDevMode } from '@angular/core';

/** `ng serve` uses the local server, and the published app the real one. */
export const url = isDevMode()
  ? 'http://localhost:3000'
  : 'https://tot-fet-backend-production.up.railway.app';

/** Tells the server which changes come from here, so it doesn't announce them back. */
export const CLIENT_ID = crypto.randomUUID();

export const LOCAL_STORAGE_KEYS = {
  SELECTED_TAB: 'selected-tab',
  SESSION: 'session',
  SELECTED_LIST: 'selected-list',
  GROUP_BY_CATEGORY: 'group-by-category',
};

/** No longer used, and some held list passwords in plain text. */
export const OLD_LOCAL_STORAGE_KEYS = [
  'Authorization',
  'lists',
  'list-passwords',
  'swipe-learned',
];

/** Limits the API sets on new passwords, for both users and lists. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 200;
