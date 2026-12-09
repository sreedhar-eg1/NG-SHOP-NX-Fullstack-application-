import {
  Component,
  computed,
  effect,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Store } from '@ngrx/store';

import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { SkeletonModule } from 'primeng/skeleton';
import { CheckboxModule } from 'primeng/checkbox';
import { SelectModule } from 'primeng/select';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';

import {
  CategoriesActions,
  categoriesFeature,
  Product,
  ProductItem,
  ProductsActions,
  productsFeature,
  WishlistActions,
  wishlistFeature,
} from '@frontend/products';
import { CartActions } from '@frontend/orders';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'rating-desc';

@Component({
  selector: 'eshop-products-list',
  imports: [
    FormsModule,
    ProductItem,
    InputTextModule,
    SkeletonModule,
    CheckboxModule,
    SelectModule,
    PaginatorModule,
  ],
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.css',
})
export class ProductsListComponent implements OnInit {
  private store = inject(Store);
  private messageService = inject(MessageService);

  categoryId = input<string>();
  search = input<string>();

  categories = this.store.selectSignal(categoriesFeature.selectAll);
  products = this.store.selectSignal(productsFeature.selectAll);
  loading = this.store.selectSignal(productsFeature.selectLoading);
  wishlistIds = this.store.selectSignal(wishlistFeature.selectProductIds);

  selectedCategories = signal<string[]>([]);
  searchQuery = signal('');
  sortBy = signal<SortOption>('newest');

  first = signal(0);
  rows = signal(6);

  readonly sortOptions: Array<{ label: string; value: SortOption }> = [
    { label: 'Newest Arrivals', value: 'newest' },
    { label: 'Price: Low to High', value: 'price-asc' },
    { label: 'Price: High to Low', value: 'price-desc' },
    { label: 'Top Rated', value: 'rating-desc' },
  ];

  filteredProducts = computed(() => {
    const selected = this.selectedCategories();
    const query = this.searchQuery().trim().toLowerCase();

    return this.products().filter((p) => {
      const catId =
        typeof p.category === 'string' ? p.category : p.category?.id;
      const matchesCategory =
        selected.length === 0 || (catId ? selected.includes(catId) : false);
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.brand?.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  });

  sortedProducts = computed(() => {
    const list = [...this.filteredProducts()];
    const mode = this.sortBy();

    switch (mode) {
      case 'price-asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return list.sort((a, b) => b.price - a.price);
      case 'rating-desc':
        return list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      case 'newest':
      default:
        return list.sort((a, b) => {
          const dateA = a.dateCreated ? new Date(a.dateCreated).getTime() : 0;
          const dateB = b.dateCreated ? new Date(b.dateCreated).getTime() : 0;

          return dateB - dateA;
        });
    }
  });

  paginatedProducts = computed(() => {
    const start = this.first();
    return this.sortedProducts().slice(start, start + this.rows());
  });

  constructor() {
    effect(() => {
      const queryParams = this.search();
      if (queryParams !== undefined) {
        this.searchQuery.set(queryParams);
        this.first.set(0);
      }
    });
  }

  ngOnInit(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
    const initialCat = this.categoryId();
    if (initialCat) {
      this.selectedCategories.set([initialCat]);
      this.store.dispatch(
        ProductsActions.loadProducts({ categoryIds: [initialCat] }),
      );
    } else {
      this.store.dispatch(ProductsActions.loadProducts({}));
    }
  }

  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.first.set(0);
  }

  onSortChange(sort: SortOption): void {
    this.sortBy.set(sort);
    this.first.set(0);
  }

  onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 6);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onCategoryChange(categoryIds: string[]): void {
    this.selectedCategories.set(categoryIds);
    this.first.set(0);
    this.store.dispatch(ProductsActions.loadProducts({ categoryIds }));
  }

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

  onAddToCart(product: Product): void {
    if (!product.id) return;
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
}
