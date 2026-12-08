import { Component, inject, output } from '@angular/core';

import { Store } from '@ngrx/store';

import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { MessageService } from 'primeng/api';

import { ProductItem } from '../product-item/product-item';

import { productsFeature } from '../../state/products.reducer';
import { wishlistFeature } from '../../state/wishlist.reducer';
import { WishlistActions } from '../../state/wishlist.actions';

import { Product } from '../../models/product.model';

@Component({
  selector: 'ngshop-featured-products',
  imports: [SkeletonModule, MessageModule, ProductItem],
  templateUrl: './featured-products.html',
  styleUrl: './featured-products.css',
})
export class FeaturedProducts {
  private store = inject(Store);
  private messageService = inject(MessageService);

  wishlistIds = this.store.selectSignal(wishlistFeature.selectProductIds);
  addToCart = output<Product>();

  featuredProducts = this.store.selectSignal(
    productsFeature.selectFeaturedProduct,
  );
  loading = this.store.selectSignal(productsFeature.selectLoading);
  error = this.store.selectSignal(productsFeature.selectError);

  isProductWishlisted(productId?: string): boolean {
    return Boolean(productId && this.wishlistIds().includes(productId));
  }

  onToggleWishlist(product: Product): void {
    if (!product.id) return;
    const alreadySaved = this.isProductWishlisted(product.id);
    this.store.dispatch(
      WishlistActions.toggleWishlistItem({ productId: product.id }),
    );
    this.messageService.add({
      severity: alreadySaved ? 'info' : 'success',
      summary: alreadySaved ? 'Removed from Wishlist' : 'Saved to Wishlist',
      detail: product.name,
    });
  }
}
