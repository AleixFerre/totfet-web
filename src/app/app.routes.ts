import { Routes } from '@angular/router';
import { authGuard, loggedOutGuard } from './auth/auth.guard';
import { HomeComponent } from './home/home.component';
import { JoinComponent } from './join/join.component';
import { LoginComponent } from './login/login.component';
import { NotFoundComponent } from './not-found/not-found.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [loggedOutGuard],
  },
  {
    path: 'home',
    component: HomeComponent,
    canActivate: [authGuard],
  },
  {
    path: 'join',
    component: JoinComponent,
    canActivate: [authGuard],
  },
  {
    path: 'help',
    loadComponent: () =>
      import('./help-page/help-page.component').then((m) => m.HelpPageComponent),
  },
  {
    path: '**',
    component: NotFoundComponent,
  },
];
