import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';

import {HomeComponent} from './home.component';

describe('HomeComponent', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
  });

  afterEach(() => localStorage.clear());

  async function links() {
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    return Array.from<HTMLAnchorElement>(fixture.nativeElement.querySelectorAll('a'))
      .map((link) => [link.textContent!.trim(), link.getAttribute('href')]);
  }

  it('should lead to the sign-in page when signed out', async () => {
    expect(await links()).toEqual([['Anmelden', '/auth']]);
  });

  it('should lead to the projects when signed in', async () => {
    localStorage.setItem('user', JSON.stringify({id: 1, email: 'user@example.com', token: 'my-token'}));

    expect(await links()).toEqual([['Zu den Projekten', '/project-list']]);
  });
});
