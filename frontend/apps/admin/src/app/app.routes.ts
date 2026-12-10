import { Route } from '@angular/router';

import { adminGuard, LoginComponent, RegisterComponent } from '@frontend/users';

import { ShellComponent } from './shared/shell/shell.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { CategoriesListComponent } from './pages/categories/categories-list.component';
import { CategoriesFormComponent } from './pages/categories/categories-form.component';
import { ProductsListComponent } from './pages/products/products-list.component';
import { UsersListComponent } from './pages/users/users-list.component';
import { UsersFormComponent } from './pages/users/users-form.component';
import { OrdersListComponent } from './pages/orders/orders-list.component';
import { OrdersDetailComponent } from './pages/orders/orders-detail.component';
import { ProductsFormComponent } from './pages/products/products-form.component';

export const appRoutes: Route[] = [
  {
    path: 'login',
    component: LoginComponent,
    data: { redirectUrl: '/dashboard' }, // Binds automatically via withComponentInputBinding()
  },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'categories', component: CategoriesListComponent },
      { path: 'categories/form', component: CategoriesFormComponent },
      { path: 'categories/form/:id', component: CategoriesFormComponent },
      { path: 'products', component: ProductsListComponent },
      { path: 'products/form', component: ProductsFormComponent },
      { path: 'products/form/:id', component: ProductsFormComponent },
      { path: 'users', component: UsersListComponent },
      { path: 'users/form', component: UsersFormComponent },
      { path: 'users/form/:id', component: UsersFormComponent },
      { path: 'orders', component: OrdersListComponent },
      { path: 'orders/:id', component: OrdersDetailComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
