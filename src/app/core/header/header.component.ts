import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { RouterLinkActive, RouterLink } from '@angular/router';

import {AuthService} from '../../auth/auth.service';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterLinkActive, RouterLink]
})
export class HeaderComponent {
  private authService = inject(AuthService);

  isAuthenticated = this.authService.isAuthenticated;

  onLogout() {
    this.authService.logout();
  }
}
