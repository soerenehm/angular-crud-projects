import {TestBed} from '@angular/core/testing';
import {HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';

import {AuthInterceptor} from './auth.interceptor';

describe('AuthInterceptor', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        {provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true}
      ]
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => localStorage.clear());

  function sentHeaders() {
    TestBed.inject(HttpClient).get('/test', {headers: {'Content-Type': 'application/json'}}).subscribe();
    return http.expectOne('/test').request.headers;
  }

  it('should send the stored token and keep other headers', () => {
    localStorage.setItem('user', JSON.stringify({token: 'my-token'}));

    const headers = sentHeaders();

    expect(headers.get('auth')).toBe('my-token');
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  it('should not send a token without a signed-in user', () => {
    expect(sentHeaders().has('auth')).toBe(false);
  });
});
