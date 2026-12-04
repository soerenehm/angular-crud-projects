import {Component} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter, Router} from '@angular/router';

import {AuthGuard} from './auth.guard';
import {AuthService} from './auth.service';

@Component({selector: 'app-test-page', template: ''})
class TestPageComponent {
}

describe('AuthGuard', () => {
  let router: Router;
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          {path: 'auth', component: TestPageComponent},
          {path: 'project-list', component: TestPageComponent, canActivate: [AuthGuard]}
        ])
      ]
    });
    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => localStorage.clear());

  function signIn() {
    authService.signIn('user@example.com', 'secret');
    TestBed.inject(HttpTestingController).expectOne(() => true)
      .flush([{id: 1, email: 'user@example.com', password: btoa('secret')}]);
  }

  it('should block the project list without a signed-in user', async () => {
    expect(await router.navigateByUrl('/project-list')).toBe(false);
    expect(router.url).not.toBe('/project-list');
  });

  it('should open the project list for a signed-in user', async () => {
    signIn();

    expect(await router.navigateByUrl('/project-list')).toBe(true);
    expect(router.url).toBe('/project-list');
  });

  it('should block the project list again after logout', async () => {
    signIn();
    authService.logout();

    expect(await router.navigateByUrl('/project-list')).toBe(false);
  });
});
