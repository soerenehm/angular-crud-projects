import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {Router} from '@angular/router';

import {AuthService} from './auth.service';
import {User} from './user.model';

const url = 'http://localhost/users';
const email = 'user@example.com';
const storedUser = new User(1, email, btoa('secret'));

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;
  let navigateByUrl: jest.Mock;

  beforeEach(() => {
    localStorage.clear();
    navigateByUrl = jest.fn();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), {provide: Router, useValue: {navigateByUrl}}]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function answerLookup(...found: User[]) {
    http.expectOne({method: 'GET', url: url + '?email=' + email}).flush(found);
  }

  function expectSignedIn() {
    expect(service.isAuthenticated()).toBe(true);
    expect(service.errorMessage()).toBeNull();
    expect(navigateByUrl).toHaveBeenCalledWith('project-list');
    expect(JSON.parse(localStorage.getItem('user')!)).toEqual({...storedUser, token: expect.stringMatching(/^[0-9a-f-]{36}$/)});
  }

  function expectRejected(message: string) {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.errorMessage()).toContain(message);
    expect(navigateByUrl).not.toHaveBeenCalled();
    expect(localStorage.getItem('user')).toBeNull();
  }

  it('should sign in with the correct password', () => {
    service.signIn(email, 'secret');
    answerLookup({...storedUser});

    expectSignedIn();
  });

  it('should encode special characters in the email address', () => {
    service.signIn('a+b&c@example.com', 'secret');

    const request = http.expectOne((candidate) => candidate.method === 'GET');
    expect(new URL(request.request.urlWithParams).searchParams.get('email')).toBe('a+b&c@example.com');
    request.flush([]);
  });

  it('should reject a wrong password', () => {
    service.signIn(email, 'wrong');
    answerLookup({...storedUser});

    expectRejected('Das Passwort ist falsch.');
  });

  it('should reject an unknown user', () => {
    service.signIn(email, 'secret');
    answerLookup();

    expectRejected('Der Benutzer wurde nicht gefunden. Bitte registrieren.');
  });

  it('should create a new user on sign up', () => {
    service.signUp(email, 'secret');
    answerLookup();
    const request = http.expectOne({method: 'POST', url});
    expect(request.request.body).toEqual({id: null, email, password: btoa('secret')});
    request.flush({...storedUser});

    expectSignedIn();
  });

  it('should not create a user that already exists', () => {
    service.signUp(email, 'secret');
    answerLookup({...storedUser});

    expectRejected('Der Benutzer existiert bereits. Bitte anmelden.');
  });

  it.each([
    ['sign in', () => service.signIn(email, 'secret')],
    ['sign up', () => service.signUp(email, 'secret')]
  ])('should report a server error on %s', (_, action) => {
    action();
    http.expectOne((request) => request.method === 'GET').flush(null, {status: 500, statusText: 'Server Error'});

    expectRejected('Die Anfrage ist fehlgeschlagen (Status 500).');
  });

  it('should report a server error when the user cannot be created', () => {
    service.signUp(email, 'secret');
    answerLookup();
    http.expectOne({method: 'POST', url}).flush(null, {status: 500, statusText: 'Server Error'});

    expectRejected('Die Anfrage ist fehlgeschlagen (Status 500).');
  });

  it('should no longer be authorized after logout', () => {
    service.signIn(email, 'secret');
    answerLookup({...storedUser});

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('user')).toBeNull();
    expect(navigateByUrl).toHaveBeenCalledWith('auth');
  });

  describe('after a page reload', () => {
    function reload(): AuthService {
      return TestBed.runInInjectionContext(() => new AuthService());
    }

    it('should restore the signed-in user and keep the token', () => {
      service.signIn(email, 'secret');
      answerLookup({...storedUser});
      const stored = localStorage.getItem('user');

      expect(reload().isAuthenticated()).toBe(true);
      expect(localStorage.getItem('user')).toBe(stored);
    });

    it('should stay signed out after logout', () => {
      service.signIn(email, 'secret');
      answerLookup({...storedUser});
      service.logout();

      expect(reload().isAuthenticated()).toBe(false);
    });

    it.each(['not json', '{}', 'null', '{"email":"user@example.com"}'])('should discard the unusable entry %s', (entry) => {
      localStorage.setItem('user', entry);

      expect(reload().isAuthenticated()).toBe(false);
      expect(localStorage.getItem('user')).toBeNull();
    });
  });
});
