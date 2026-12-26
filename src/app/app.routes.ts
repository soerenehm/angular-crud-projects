import {Routes} from '@angular/router';

import {HomeComponent} from './core/home/home.component';
import {ProjectListComponent} from './projects/project-list/project-list.component';
import {AuthComponent} from './auth/auth.component';
import {AuthGuard} from './auth/auth.guard';

export const appRoutes: Routes = [
  {path: '', component: HomeComponent},
  {path: 'project-list', component: ProjectListComponent, canActivate: [AuthGuard]},
  {path: 'auth', component: AuthComponent},
  {path: '**', redirectTo: ''}
];
