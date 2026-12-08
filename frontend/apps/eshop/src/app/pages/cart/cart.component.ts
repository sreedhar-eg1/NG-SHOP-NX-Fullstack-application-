import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { CartActions, cartFeature, CartItem } from '@frontend/orders';
import { WishlistActions } from '@frontend/products';

import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService } from 'primeng/api';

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
  private messageService = inject(MessageService)

  cartItems = this.store.selectSignal(cartFeature.selectItems);
  cartCount = this.store.selectSignal(cartFeature.selectCartCount);
  totalPrice = this.store.selectSignal(cartFeature.selectCartTotalPrice);

  updateQty(productId: string, quantity: number): void {
    if (!quantity || quantity < 1) return;
    this.store.dispatch(CartActions.updateQunatity({ productId, quantity }));
  }

  removeItem(productId: string): void {
    this.store.dispatch(CartActions.removeItem({ productId }));
  }

  saveForLater(item: CartItem): void {
    this.store.dispatch(WishlistActions.addWishlistItem({productId: item.productId}))
    this.store.dispatch(CartActions.removeItem({productId: item.productId}))

    this.messageService.add({
      severity: 'info',
      summary: 'Saved for Later',
      detail: `${item.product?.name ?? 'Item'} moved to your wishlist`,
    });
  }
}
