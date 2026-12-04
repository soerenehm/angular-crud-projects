import { Injectable, inject } from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';
import {Router} from '@angular/router';
import {BehaviorSubject, Observable, Subject} from 'rxjs';
import {map} from 'rxjs/operators';

import {User} from './user.model';

@Injectable({providedIn: 'root'})
export class AuthService {
  private httpClient = inject(HttpClient);
  private router = inject(Router);

  userChanged = new Subject<User>();
  userChangedLast = new BehaviorSubject<User>(null);
  errorOccurred = new Subject<any>();

  httpOptions = {
    headers: new HttpHeaders({'Content-Type': 'application/json'})
  };

  static storeUser(user: User) {
    const userData = {...user, token: crypto.randomUUID()}; // Fake token generation
    localStorage.setItem('user', JSON.stringify(userData));
  }

  signUp(email: string, password: string) {
    this.getUser(email).subscribe({
      next: (response: User[]) => {
        if (response.length > 0) {
          this.errorOccurred.next('User already exists. Sign in!');
        } else {
          const url = 'http://localhost/users';
          const encodedPassword = window.btoa(password); // Fake encryption
          this.httpClient.post<User>(url, {id: null, email: email, password: encodedPassword}, this.httpOptions).subscribe({
            next: (user: User) => {
              this.userChanged.next(user);
              this.userChangedLast.next(user);
              AuthService.storeUser(user);
            },
            error: (err) => {
              this.handleError(err);
            }
          });
        }
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  signIn(email: string, password: string) {
    this.getUser(email).subscribe({
      next: (response: User[]) => {
        if (response.length > 0) {
          const user = response.pop();
          if (!this.checkPassword(user.password, password)) {
            this.errorOccurred.next('Wrong password!');
            return;
          }
          this.userChanged.next(user);
          this.userChangedLast.next(user);
          AuthService.storeUser(user);
        } else {
          this.errorOccurred.next('User not found. Sign up!');
        }
      },
      error: (err) => {
        this.handleError(err);
      }
    });
  }

  logout() {
    this.userChanged.next(null);
    this.userChangedLast.next(null);
    localStorage.removeItem('user');
    void this.router.navigateByUrl('auth');
  }

  getUser(email: string): Observable<User[]> {
    const url = 'http://localhost/users';
    return this.httpClient.get<User[]>(url, {...this.httpOptions, params: {email}});
  }

  handleError(err: any): void {
    this.errorOccurred.next(err.message);
  }

  checkPassword(password: string, input: string) {
    return window.atob(password) === input;
  }

  isAuthorized() {
    return this.userChangedLast.pipe(map((user) => {
      return !!user;
    }));
  }
}
