import { HttpContext, HttpContextToken, HttpErrorResponse } from '@angular/common/http';

/** Set on requests whose caller shows the error itself, instead of a toast. */
export const HANDLES_ERRORS = new HttpContextToken<boolean>(() => false);

export function handlesErrors(): HttpContext {
  return new HttpContext().set(HANDLES_ERRORS, true);
}

/** `known` holds the messages for the statuses that mean something specific to the caller. */
export function errorMessage(
  err: HttpErrorResponse,
  known: Record<number, string> = {},
): string {
  if (known[err.status]) return known[err.status];
  if (err.status === 0) {
    return "No s'ha pogut connectar amb el servidor. Comprova la connexió.";
  }
  if (err.status === 401) return 'La sessió ha caducat. Torna a entrar.';
  if (err.status === 403) return 'Ja no tens accés a aquesta llista.';
  if (err.status === 429) {
    return "Massa intents. Espera't un quart d'hora i torna-ho a provar.";
  }
  if (err.status >= 500) {
    return 'El servidor ha fallat. Torna-ho a provar més tard.';
  }
  // The API answers with `{ error: string }`, but a proxy in between may not.
  const detail = err.error?.error;
  return typeof detail === 'string'
    ? `Error: ${detail}`
    : `Error inesperat (${err.status})`;
}
