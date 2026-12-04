import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';

import { CartIcon } from '@frontend/orders';

import { AuthAction, authFeature } from '@frontend/users';

@Component({
  selector: 'eshop-header',
  imports: [RouterLink, RouterLinkActive, ButtonModule, CartIcon],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent {
  private store = inject(Store);

  isLoggedIn = this.store.selectSignal(authFeature.selectIsAuthenticated);

  logout(): void {
    this.store.dispatch(AuthAction.logout());
  }
}
