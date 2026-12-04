import {Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';

import {AuthService} from '../../auth/auth.service';

@Component({
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.css'],
    imports: [RouterLink]
})
export class HomeComponent {
  isAuthenticated = inject(AuthService).isAuthenticated;
}
