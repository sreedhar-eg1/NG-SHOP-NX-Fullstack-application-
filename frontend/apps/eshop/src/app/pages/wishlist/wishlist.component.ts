import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';

import {
  Product,
  ProductsActions,
  WishlistActions,
  wishlistFeature,
} from '@frontend/products';
import { CartActions } from '@frontend/orders';

@Component({
  selector: 'eshop-wishlist',
  imports: [RouterLink, CurrencyPipe, ButtonModule, TagModule],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css',
})
export class WishlistComponent implements OnInit {
  private store = inject(Store);
  private messageService = inject(MessageService);

  wishlistProducts = this.store.selectSignal(
    wishlistFeature.selectWishlistProducts,
  );

  ngOnInit(): void {
    this.store.dispatch(ProductsActions.loadProducts({}));
  }

  moveToCart(product: Product): void {
    if (!product.id) return;

    this.store.dispatch(
      CartActions.addItem({
        item: { productId: product.id, quantity: 1, product },
      }),
    );
    this.store.dispatch(
      WishlistActions.removeWishlistItem({ productId: product.id }),
    );

    this.messageService.add({
      severity: 'success',
      summary: 'Moved to Cart',
      detail: `${product.name} moved to your shopping cart`,
    });
  }

  removeItem(product: Product): void {
    if (!product.id) return;

    this.store.dispatch(
      WishlistActions.removeWishlistItem({ productId: product.id }),
    );
  }

  clearWishlist(): void {
    this.store.dispatch(WishlistActions.clearWislist());
  }
}
