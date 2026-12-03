import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { MessageService } from 'primeng/api';

import {
  CategoriesBanner,
  FeaturedProducts,
  Product,
} from '@frontend/products';
import { CartActions } from '@frontend/orders';

@Component({
  selector: 'eshop-home',
  imports: [RouterLink, CategoriesBanner, FeaturedProducts],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private store = inject(Store);
  private messageService = inject(MessageService);

  onAddToCart(product: Product): void {
    if (product.id) {
      this.store.dispatch(
        CartActions.addItem({
          item: { productId: product.id, quantity: 1, product },
        }),
      );
      this.messageService.add({
        severity: 'success',
        summary: 'Added to Cart',
        detail: `${product.name} added to your shopping cart`,
      });
    }
  }
}
