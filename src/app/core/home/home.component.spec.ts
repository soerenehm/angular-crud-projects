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

  async function text() {
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();
    return fixture.nativeElement.textContent;
  }

  it('should ask to sign in when signed out', async () => {
    expect(await text()).toContain('Bitte anmelden oder registrieren');
  });

  it('should not ask to sign in when signed in', async () => {
    localStorage.setItem('user', JSON.stringify({id: 1, email: 'user@example.com', token: 'my-token'}));

    expect(await text()).not.toContain('Bitte anmelden');
  });
});
