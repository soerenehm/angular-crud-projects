import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import {Subscription} from 'rxjs';

import {AuthService} from '../../auth/auth.service';
import { RouterLinkActive, RouterLink } from '@angular/router';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLinkActive, RouterLink]
})
export class HeaderComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);

  isAuthenticated = false;
  userSubscription: Subscription;

  ngOnInit() {
    this.userSubscription = this.authService.userChanged.subscribe((user) => {
      this.isAuthenticated = user !== null;
    });
  }

  onLogout() {
    this.authService.logout();
  }

  ngOnDestroy(): void {
    this.userSubscription.unsubscribe();
  }

}
