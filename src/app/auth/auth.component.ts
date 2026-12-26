import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

import {AuthService} from './auth.service';

const emptyCredentials = {email: '', password: ''};

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.css'],
    imports: [FormField, FormRoot]
})
export class AuthComponent {
  private authService = inject(AuthService);

  authForm = form(signal(emptyCredentials), (path) => {
    required(path.email);
    required(path.password);
  }, {submission: {action: async () => this.onSubmit()}});
  isSignInMode = true;
  errorMessage = this.authService.errorMessage;

  constructor() {
    this.authService.clearError();
  }

  onSubmit() {
    const {email, password} = this.authForm().value();
    if (this.isSignInMode) {
      this.authService.signIn(email, password);
    } else {
      this.authService.signUp(email, password);
    }
    this.authForm().reset(emptyCredentials);
  }

  onSignUp() {
    this.isSignInMode = false;
  }

  onSignIn() {
    this.isSignInMode = true;
  }

  onClearErrorMessage() {
    this.authService.clearError();
  }
}
