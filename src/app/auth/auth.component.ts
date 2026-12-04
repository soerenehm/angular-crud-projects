import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';

import {User} from './user.model';
import {AuthService} from './auth.service';

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ReactiveFormsModule]
})
export class AuthComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private router = inject(Router);

  authForm: FormGroup = new FormGroup({
    'email': new FormControl(null, Validators.required),
    'password': new FormControl(null, Validators.required)
  });
  isSignInMode = true;
  errorMessage: string = null;
  errorSubscription: Subscription;
  userSubscription: Subscription;

  ngOnInit(): void {
    this.userSubscription = this.authService.userChanged.subscribe((user) => {
      if (user) {
        void this.router.navigateByUrl('project-list');
      } else {
        void this.router.navigateByUrl('');
      }
    });
    this.errorSubscription = this.authService.errorOccurred.subscribe((err: any) => {
      this.errorMessage = err;
    });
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
    this.errorMessage = null;
  }

  ngOnDestroy(): void {
    this.userSubscription.unsubscribe();
    this.errorSubscription.unsubscribe();
  }
}
