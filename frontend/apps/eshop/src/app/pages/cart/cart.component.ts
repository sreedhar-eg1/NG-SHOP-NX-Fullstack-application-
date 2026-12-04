import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartActions, cartFeature } from '@frontend/orders';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';

@Component({
  selector: 'eshop-cart',
  imports: [
    RouterLink,
    FormsModule,
    CurrencyPipe,
    ButtonModule,
    InputNumberModule,
  ],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css',
})
export class CartComponent {
  private store = inject(Store);

  cartItems = this.store.selectSignal(cartFeature.selectItems);
  cartCount = this.store.selectSignal(cartFeature.selectCartCount);
  totalPrice = this.store.selectSignal(cartFeature.selectCartTotalPrice);

  updateQty(productId: string, quantity: number): void {
    this.store.dispatch(CartActions.updateQunatity({ productId, quantity }));
  }

  removeItem(productId: string): void {
    this.store.dispatch(CartActions.removeItem({ productId }));
  }
}
