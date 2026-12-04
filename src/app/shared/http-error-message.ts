import {HttpErrorResponse} from '@angular/common/http';

/** Turns a failed request into a message for the user. */
export function httpErrorMessage(error: HttpErrorResponse): string {
  // Status 0 means that there was no response at all.
  return error.status === 0
    ? 'Der Server ist nicht erreichbar.'
    : `Die Anfrage ist fehlgeschlagen (Status ${error.status}).`;
}
