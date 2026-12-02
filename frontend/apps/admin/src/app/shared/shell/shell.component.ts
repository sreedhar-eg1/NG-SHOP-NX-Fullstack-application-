import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { Store } from '@ngrx/store';

import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AuthAction } from '@frontend/users';

@Component({
  selector: 'admin-shell',
  imports: [RouterOutlet, RouterLink, ToastModule, ConfirmDialogModule],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class ShellComponent {
  private store = inject(Store);

  navItems = [
    { label: 'Dashboard', icon: 'pi-home', route: '/dashboard' },
    { label: 'Products', icon: 'pi-briefcase', route: '/products' },
    { label: 'Categories', icon: 'pi-list', route: '/categories' },
    { label: 'Orders', icon: 'pi-shopping-cart', route: '/orders' },
    { label: 'Users', icon: 'pi-users', route: '/users' },
  ];

  logout() {
    this.store.dispatch(AuthAction.logout());
  }
}
