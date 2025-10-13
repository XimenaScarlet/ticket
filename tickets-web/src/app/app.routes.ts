import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { TicketsListComponent } from './components/tickets-list/tickets-list.component';

export const routes: Routes = [
  // Público (sin sidebar)
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // App protegida (con sidebar)
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./components/app-shell/app-shell.component')
      .then(m => m.AppShellComponent),
    children: [
      { path: 'tickets', component: TicketsListComponent },
      {
        path: 'tickets/old',
        loadComponent: () => import('./components/tickets-old/tickets-old.component')
          .then(m => m.TicketsOldComponent)
      },
      // otras rutas...
      { path: '', redirectTo: 'tickets', pathMatch: 'full' }
    ]
  },

  // fallback
  { path: '**', redirectTo: 'login' }
];
