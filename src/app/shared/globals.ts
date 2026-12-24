const USE_PROD = true;

export const url = USE_PROD
  ? 'https://tot-fet-backend-production.up.railway.app'
  : 'http://localhost:3000';

/** Tells the server which changes come from here, so it doesn't announce them back. */
export const CLIENT_ID = crypto.randomUUID();

export const LOCAL_STORAGE_KEYS = {
  SELECTED_TAB: 'selected-tab',
  SESSION: 'session',
  SELECTED_LIST: 'selected-list',
  LIST_PASSWORDS: 'list-passwords',
  GROUP_BY_CATEGORY: 'group-by-category',
  SWIPE_LEARNED: 'swipe-learned',
};

/** Held list passwords in plain text before there were accounts. */
export const OLD_LOCAL_STORAGE_KEYS = ['Authorization', 'lists'];

/** Limits the API sets on new passwords, for both users and lists. */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 200;
