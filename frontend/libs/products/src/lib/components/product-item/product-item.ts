import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { RatingModule } from 'primeng/rating';

import { Product } from '../../models/product.model';

@Component({
  selector: 'ngshop-product-item',
  imports: [
    FormsModule,
    CurrencyPipe,
    RouterLink,
    ButtonModule,
    TagModule,
    RatingModule,
  ],
  templateUrl: './product-item.html',
  styleUrl: './product-item.css',
})
export class ProductItem {
  product = input.required<Product>();
  isWishlisted = input<boolean>(false);
  addToCart = output<Product>();
  toggleWishlist = output<Product>();

  stockStatus = computed(() => {
    const stock = this.product().countInStock;

    if (stock === 0) {
      return { label: 'Out of Stock', severity: 'danger' as const };
    }
    if (stock <= 5) {
      return { label: `Only ${stock} left!`, severity: 'warn' as const };
    }
    return null;
  });
}
