import {HttpErrorResponse} from '@angular/common/http';

import {httpErrorMessage} from './http-error-message';

describe('httpErrorMessage', () => {
  it('should report an unreachable server', () => {
    expect(httpErrorMessage(new HttpErrorResponse({status: 0}))).toBe('Der Server ist nicht erreichbar.');
  });

  it('should report the status of a failed request', () => {
    expect(httpErrorMessage(new HttpErrorResponse({status: 500}))).toBe('Die Anfrage ist fehlgeschlagen (Status 500).');
  });
});
