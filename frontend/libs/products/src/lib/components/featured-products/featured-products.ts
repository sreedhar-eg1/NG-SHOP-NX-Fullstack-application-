import { Component, inject, output } from '@angular/core';

import { Store } from '@ngrx/store';

import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';

import { ProductItem } from '../product-item/product-item';
import { productsFeature } from '../../state/products.reducer';

import { Product } from '../../models/product.model';

@Component({
  selector: 'ngshop-featured-products',
  imports: [SkeletonModule, MessageModule, ProductItem],
  templateUrl: './featured-products.html',
  styleUrl: './featured-products.css',
})
export class FeaturedProducts {
  private store = inject(Store);

  addToCart = output<Product>();

  featuredProducts = this.store.selectSignal(
    productsFeature.selectFeaturedProduct,
  );
  loading = this.store.selectSignal(productsFeature.selectLoading);
  error = this.store.selectSignal(productsFeature.selectError);
}
