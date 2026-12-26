import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter, Router} from '@angular/router';

import {respond} from '../../testing/respond';
import {AuthComponent} from './auth.component';

describe('AuthComponent', () => {
  let fixture: ComponentFixture<AuthComponent>;
  let page: HTMLElement;
  let http: HttpTestingController;
  let navigateByUrl: jest.SpyInstance;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    http = TestBed.inject(HttpTestingController);
    navigateByUrl = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(AuthComponent);
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function button(text: string) {
    return Array.from(page.querySelectorAll('button')).find((element) => element.textContent.trim() === text)!;
  }

  function enter(id: string, value: string) {
    const input = page.querySelector<HTMLInputElement>('#' + id)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  async function submit(buttonText: string, password = 'secret') {
    enter('email', 'user@example.com');
    enter('password', password);
    await fixture.whenStable();
    button(buttonText).click();
    await fixture.whenStable();
  }

  async function answerLookup(...users: object[]) {
    await respond(fixture, http.expectOne({method: 'GET', url: 'http://localhost/users?email=user@example.com'}), users);
  }

  const user = {id: 1, email: 'user@example.com', password: btoa('secret')};

  it('should only enable the buttons when both fields are filled', async () => {
    expect(button('Anmelden').disabled).toBe(true);
    expect(button('Registrieren').disabled).toBe(true);

    enter('email', 'user@example.com');
    await fixture.whenStable();
    expect(button('Anmelden').disabled).toBe(true);

    enter('password', 'secret');
    await fixture.whenStable();
    expect(button('Anmelden').disabled).toBe(false);
    expect(button('Registrieren').disabled).toBe(false);
  });

  it('should hide the password while typing', () => {
    expect(page.querySelector<HTMLInputElement>('#password')!.type).toBe('password');
  });

  it('should open the project list after sign in', async () => {
    await submit('Anmelden');
    await answerLookup(user);

    expect(navigateByUrl).toHaveBeenCalledWith('project-list');
  });

  it('should open the project list after sign up', async () => {
    await submit('Registrieren');
    await answerLookup();
    await respond(fixture, http.expectOne({method: 'POST', url: 'http://localhost/users'}), user);

    expect(navigateByUrl).toHaveBeenCalledWith('project-list');
  });

  it('should clear both fields after submitting', async () => {
    await submit('Anmelden');
    await answerLookup(user);

    expect(page.querySelector<HTMLInputElement>('#email')!.value).toBe('');
    expect(page.querySelector<HTMLInputElement>('#password')!.value).toBe('');
    expect(button('Anmelden').disabled).toBe(true);
  });

  it('should show an error message that can be closed', async () => {
    await submit('Anmelden', 'wrong');
    await answerLookup(user);

    expect(page.querySelector('.alert-danger')!.textContent).toContain('Das Passwort ist falsch.');
    expect(navigateByUrl).not.toHaveBeenCalled();

    button('Schließen').click();
    await fixture.whenStable();
    expect(page.querySelector('.alert-danger')).toBeNull();
  });
});
