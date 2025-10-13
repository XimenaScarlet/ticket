import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { TicketsListComponent } from './components/tickets-list/tickets-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // vista principal protegida
  { path: 'tickets', component: TicketsListComponent, canActivate: [authGuard] },

  // redirección raíz → login
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: '**', redirectTo: 'login' },

  {
  path: 'tickets/old',
  loadComponent: () => import('./components/tickets-old/tickets-old.component')
    .then(m => m.TicketsOldComponent),
  canActivate: [authGuard]
},

];
