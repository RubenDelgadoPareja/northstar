import type { Routes } from '@angular/router';

import { authGuard } from './presentation/auth/auth.guard';
import { guestGuard } from './presentation/auth/auth.guard';

/**
 * Every page is lazy-loaded (`loadComponent`), so the initial bundle stays
 * small — Angular's declarative equivalent of the React app's manualChunks.
 */
export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./presentation/login/LoginPage').then((m) => m.LoginPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./presentation/shell/RootLayout').then((m) => m.RootLayout),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./presentation/overview/OverviewPage').then((m) => m.OverviewPage),
      },
      {
        path: 'customers',
        loadComponent: () =>
          import('./presentation/customers/CustomersPage').then((m) => m.CustomersPage),
      },
      {
        path: 'customers/new',
        loadComponent: () =>
          import('./presentation/customers/CustomerCreatePage').then((m) => m.CustomerCreatePage),
      },
      {
        path: 'customers/:id',
        loadComponent: () =>
          import('./presentation/customers/CustomerDetailPage').then((m) => m.CustomerDetailPage),
      },
      {
        path: 'customers/:id/edit',
        loadComponent: () =>
          import('./presentation/customers/CustomerEditPage').then((m) => m.CustomerEditPage),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./presentation/NotFoundPage').then((m) => m.NotFoundPage),
  },
];
