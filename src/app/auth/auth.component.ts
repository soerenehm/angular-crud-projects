import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

import {AuthService} from './auth.service';

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.css'],
    imports: [ReactiveFormsModule]
})
export class AuthComponent {
  private authService = inject(AuthService);

  authForm = inject(NonNullableFormBuilder).group({
    email: ['', Validators.required],
    password: ['', Validators.required]
  });
  isSignInMode = true;
  errorMessage = this.authService.errorMessage;

  constructor() {
    this.authService.clearError();
  }

  onSubmit() {
    const {email, password} = this.authForm.getRawValue();
    if (this.isSignInMode) {
      this.authService.signIn(email, password);
    } else {
      this.authService.signUp(email, password);
    }
    this.authForm.reset();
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
