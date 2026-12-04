import { Injectable, computed, inject, signal } from '@angular/core';
import {HttpClient, HttpErrorResponse, HttpHeaders} from '@angular/common/http';
import {Router} from '@angular/router';
import {Observable} from 'rxjs';

import {httpErrorMessage} from '../shared/http-error-message';
import {User} from './user.model';

const url = 'http://localhost/users';

@Injectable({providedIn: 'root'})
export class AuthService {
  private httpClient = inject(HttpClient);
  private router = inject(Router);

  private userState = signal<User | null>(AuthService.restoreUser());
  private errorState = signal<string | null>(null);

  readonly isAuthenticated = computed(() => !!this.userState());
  readonly errorMessage = this.errorState.asReadonly();

  private httpOptions = {
    headers: new HttpHeaders({'Content-Type': 'application/json'})
  };

  private static storeUser(user: User) {
    const userData = {...user, token: crypto.randomUUID()}; // Fake token generation
    localStorage.setItem('user', JSON.stringify(userData));
  }

  private static restoreUser(): User | null {
    try {
      const user = JSON.parse(localStorage.getItem('user') ?? 'null');
      if (user?.email && user.token) {
        return user;
      }
    } catch {
      // Unreadable data is treated like a missing user.
    }
    localStorage.removeItem('user');
    return null;
  }

  signUp(email: string, password: string) {
    this.getUser(email).subscribe({
      next: (response: User[]) => {
        if (response.length > 0) {
          this.errorState.set('Der Benutzer existiert bereits. Bitte anmelden.');
        } else {
          const encodedPassword = window.btoa(password); // Fake encryption
          this.httpClient.post<User>(url, {id: null, email: email, password: encodedPassword}, this.httpOptions).subscribe({
            next: (user) => this.startSession(user),
            error: (err) => this.handleError(err)
          });
        }
      },
      error: (err) => this.handleError(err)
    });
  }

  signIn(email: string, password: string) {
    this.getUser(email).subscribe({
      next: (response: User[]) => {
        const user = response.at(-1);
        if (user) {
          if (!this.checkPassword(user.password, password)) {
            this.errorState.set('Das Passwort ist falsch.');
            return;
          }
          this.startSession(user);
        } else {
          this.errorState.set('Der Benutzer wurde nicht gefunden. Bitte registrieren.');
        }
      },
      error: (err) => this.handleError(err)
    });
  }

  logout() {
    localStorage.removeItem('user');
    this.userState.set(null);
    void this.router.navigateByUrl('auth');
  }

  clearError(): void {
    this.errorState.set(null);
  }

  private startSession(user: User) {
    AuthService.storeUser(user);
    this.userState.set(user);
    void this.router.navigateByUrl('project-list');
  }

  private getUser(email: string): Observable<User[]> {
    return this.httpClient.get<User[]>(url, {...this.httpOptions, params: {email}});
  }

  private handleError(err: HttpErrorResponse): void {
    this.errorState.set(httpErrorMessage(err));
  }

  private checkPassword(password: string, input: string) {
    return window.atob(password) === input;
  }
}
