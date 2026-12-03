import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/account/dashboard/account-dashboard.component').then(
        (m) => m.AccountDashboardComponent
      ),
  },
  {
    path: 'investimenti',
    loadChildren: () =>
      import('./features/investimenti/investimenti.module').then((m) => m.InvestimentiModule),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
