import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter, Router} from '@angular/router';

import {respond} from '../../../testing/respond';
import {AuthService} from '../../auth/auth.service';
import {HeaderComponent} from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let navigateByUrl: jest.SpyInstance;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    navigateByUrl = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(HeaderComponent);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => localStorage.clear());

  function entries() {
    return Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('li')).map((item) => item.textContent.trim());
  }

  async function signIn() {
    TestBed.inject(AuthService).signIn('user@example.com', 'secret');
    const request = TestBed.inject(HttpTestingController).expectOne(() => true);
    await respond(fixture, request, [{id: 1, email: 'user@example.com', password: btoa('secret')}]);
  }

  it('should offer the sign-in page when signed out', () => {
    expect(entries()).toEqual(['Home', 'Authentifizierung']);
  });

  it('should show projects and logout after sign in', async () => {
    await signIn();

    expect(entries()).toEqual(['Home', 'Projekte', 'Logout']);
  });

  it('should return to the signed-out state on logout', async () => {
    await signIn();

    const items = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('li'));
    items.find((item) => item.textContent.trim() === 'Logout').click();
    await fixture.whenStable();

    expect(entries()).toEqual(['Home', 'Authentifizierung']);
    expect(navigateByUrl).toHaveBeenCalledWith('auth');
  });
});
