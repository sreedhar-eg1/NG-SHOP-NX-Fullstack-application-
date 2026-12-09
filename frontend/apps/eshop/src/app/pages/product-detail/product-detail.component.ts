import { CurrencyPipe, DatePipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { Store } from '@ngrx/store';

import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { TagModule } from 'primeng/tag';

import {
  ProductsActions,
  productsFeature,
  WishlistActions,
  wishlistFeature,
  ProductGalleryComponent,
  ProductItem,
  Product,
} from '@frontend/products';
import { CartActions } from '@frontend/orders';
import { RatingModule } from 'primeng/rating';
import { TextareaModule } from 'primeng/textarea';
import { MessageModule } from 'primeng/message';
import { authFeature } from '@frontend/users';

@Component({
  selector: 'eshop-product-detail',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    CurrencyPipe,
    DatePipe,
    TagModule,
    InputNumberModule,
    ButtonModule,
    RatingModule,
    TextareaModule,
    MessageModule,
    ProductGalleryComponent,
    ProductItem,
  ],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  id = input.required<string>();

  product = this.store.selectSignal(productsFeature.selectSelectedProduct);
  allProducts = this.store.selectSignal(productsFeature.selectAll);
  isLoggedIn = this.store.selectSignal(authFeature.selectIsAuthenticated);
  userId = this.store.selectSignal(authFeature.selectUserId);
  loading = this.store.selectSignal(productsFeature.selectLoading);
  error = this.store.selectSignal(productsFeature.selectError);
  wishlistIds = this.store.selectSignal(wishlistFeature.selectProductIds);

  quantity = signal(1);
  activeImage = signal<string | null>(null);

  hasUserReviewed = computed(() => {
    const uid = this.userId();
    const reviews = this.product()?.reviews ?? [];
    return Boolean(uid && reviews.some((r) => r.user === uid));
  });

  isWishlisted = computed(() => {
    const productId = this.product()?.id;
    return Boolean(productId && this.wishlistIds().includes(productId));
  });

  relatedProducts = computed(() => {
    const product = this.product();
    if (!product?.id) return [];

    const currentCatId =
      typeof product.category === 'string'
        ? product.category
        : product.category?.id;
    if (!currentCatId) return [];

    return this.allProducts().filter((product) => {
      if (!product.id || product.id === currentCatId) return false;
      const catId =
        typeof product.category === 'string'
          ? product.category
          : product.category?.id;
      return catId === currentCatId;
    });
  });

  reviewForm = this.fb.nonNullable.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['', [Validators.required, Validators.minLength(5)]],
  });

  constructor() {
    effect(() => {
      const productId = this.id();
      if (productId) {
        this.store.dispatch(ProductsActions.loadProductByID({ productId }));
      }
    });
  }

  ngOnInit(): void {
    if (this.allProducts().length <= 1) {
      this.store.dispatch(ProductsActions.loadProducts({}));
    }
  }

  isProductWishlisted(productId?: string): boolean {
    return Boolean(productId && this.wishlistIds().includes(productId));
  }

  onAddRelatedToCart(product: Product): void {
    if (!product?.id) return;

    this.store.dispatch(
      CartActions.addItem({
        item: { productId: product.id, quantity: 1, product },
      }),
    );
    this.messageService.add({
      severity: 'success',
      summary: 'Added to Cart',
      detail: `${product.name} added to your cart`,
    });
  }

  onToggleRelatedWishlist(product: Product): void {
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

  toggleWishlist() {
    const item = this.product();
    if (!item?.id) return;

    const alreadySaved = this.isWishlisted();
    this.store.dispatch(
      WishlistActions.toggleWishlistItem({ productId: item.id }),
    );

    this.messageService.add({
      severity: alreadySaved ? 'info' : 'success',
      summary: alreadySaved ? 'Removed from Wishlist' : 'Saved to Wishlist',
      detail: item.name,
    });
  }

  addToCart(): void {
    const item = this.product();
    if (!item?.id) return;
    this.store.dispatch(
      CartActions.addItem({
        item: { productId: item?.id, quantity: this.quantity(), product: item },
      }),
    );
    this.messageService.add({
      severity: 'success',
      summary: 'Added to Cart',
      detail: `${this.quantity()} x ${item.name} added to cart`,
    });
  }

  submitReview(): void {
    const productId = this.product()?.id;
    if (this.reviewForm.invalid || !productId) return;

    const { rating, comment } = this.reviewForm.getRawValue();
    this.store.dispatch(
      ProductsActions.addReview({ productId, review: { comment, rating } }),
    );
    this.reviewForm.reset({ rating: 5, comment: '' });
    this.messageService.add({
      severity: 'success',
      summary: 'Review Submitted',
      detail: 'Thank you for reviewing this product!',
    });
  }
}
