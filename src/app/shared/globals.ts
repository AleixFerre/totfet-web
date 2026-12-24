const USE_PROD = true;

export const url = USE_PROD
  ? 'https://tot-fet-backend-production.up.railway.app'
  : 'http://localhost:3000';

export const LOCAL_STORAGE_KEYS = {
  SELECTED_TAB: 'selected-tab',
  AUTHORIZATION: 'Authorization',
  LISTS: 'lists',
  GROUP_BY_CATEGORY: 'group-by-category',
};
