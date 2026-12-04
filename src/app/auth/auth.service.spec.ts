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
  let users: User[];
  let errors: string[];
  let authorized: boolean;

  beforeEach(() => {
    localStorage.clear();
    navigateByUrl = jest.fn();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), {provide: Router, useValue: {navigateByUrl}}]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    users = [];
    errors = [];
    service.userChanged.subscribe((user) => users.push(user));
    service.errorOccurred.subscribe((message) => errors.push(message));
    service.isAuthorized().subscribe((value) => authorized = value);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function answerLookup(...found: User[]) {
    http.expectOne({method: 'GET', url: url + '?email=' + email}).flush(found);
  }

  function expectSignedIn() {
    expect(users).toEqual([storedUser]);
    expect(errors).toEqual([]);
    expect(authorized).toBe(true);
    expect(JSON.parse(localStorage.getItem('user'))).toEqual({...storedUser, token: expect.stringMatching(/^[0-9a-f-]{36}$/)});
  }

  function expectRejected(message: string) {
    expect(users).toEqual([]);
    expect(errors).toEqual([expect.stringContaining(message)]);
    expect(authorized).toBe(false);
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

    expectRejected('Wrong password!');
  });

  it('should reject an unknown user', () => {
    service.signIn(email, 'secret');
    answerLookup();

    expectRejected('User not found. Sign up!');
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

    expectRejected('User already exists. Sign in!');
  });

  it.each([
    ['sign in', () => service.signIn(email, 'secret')],
    ['sign up', () => service.signUp(email, 'secret')]
  ])('should report a server error on %s', (_, action) => {
    action();
    http.expectOne((request) => request.method === 'GET').flush(null, {status: 500, statusText: 'Server Error'});

    expectRejected('500');
  });

  it('should report a server error when the user cannot be created', () => {
    service.signUp(email, 'secret');
    answerLookup();
    http.expectOne({method: 'POST', url}).flush(null, {status: 500, statusText: 'Server Error'});

    expectRejected('500');
  });

  it('should no longer be authorized after logout', () => {
    service.signIn(email, 'secret');
    answerLookup({...storedUser});

    service.logout();

    expect(users).toEqual([storedUser, null]);
    expect(authorized).toBe(false);
    expect(localStorage.getItem('user')).toBeNull();
    expect(navigateByUrl).toHaveBeenCalledWith('auth');
  });
});
