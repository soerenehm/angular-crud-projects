import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import {User} from './user.model';
import {AuthService} from './auth.service';

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule]
})
export class AuthComponent {
  private authService = inject(AuthService);

  authForm: FormGroup = new FormGroup({
    'email': new FormControl(null, Validators.required),
    'password': new FormControl(null, Validators.required)
  });
  isSignInMode = true;
  errorMessage = this.authService.errorMessage;

  constructor() {
    this.authService.clearError();
  }

  onSubmit() {
    const user: User = this.authForm.value;
    if (this.isSignInMode) {
      this.authService.signIn(user.email, user.password);
    } else {
      this.authService.signUp(user.email, user.password);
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
