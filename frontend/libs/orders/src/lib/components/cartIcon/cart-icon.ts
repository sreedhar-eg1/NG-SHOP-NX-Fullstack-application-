import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { OverlayBadgeModule } from 'primeng/overlaybadge';
import { cartFeature } from '../../state/cart.reducer';

@Component({
  selector: 'ngshop-cart-icon',
  imports: [RouterLink, OverlayBadgeModule],
  templateUrl: './cart-icon.html',
  styleUrl: './cart-icon.css',
})
export class CartIcon {
  private store = inject(Store);
  cartCount = this.store.selectSignal(cartFeature.selectCartCount);
}
