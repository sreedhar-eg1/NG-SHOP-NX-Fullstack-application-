import {
  Component,
  computed,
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

import {
  CategoriesActions,
  categoriesFeature,
  Product,
  ProductItem,
  ProductsActions,
  productsFeature,
} from '@frontend/products';
import { CartActions } from '@frontend/orders';

@Component({
  selector: 'eshop-products-list',
  imports: [
    FormsModule,
    ProductItem,
    InputTextModule,
    SkeletonModule,
    CheckboxModule,
  ],
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.css',
})
export class ProductsListComponent implements OnInit {
  private store = inject(Store);
  private messageService = inject(MessageService);

  categoryId = input<string>();
  categories = this.store.selectSignal(categoriesFeature.selectAll);
  products = this.store.selectSignal(productsFeature.selectAll);
  loading = this.store.selectSignal(productsFeature.selectLoading);

  selectedCategories = signal<string[]>([]);
  searchQuery = signal('');

  filteredProducts = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const list = this.products();
    if (!query) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        (p.brand ?? '').toLowerCase().includes(query),
    );
  });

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

  onCategoryChange(categoryIds: string[]): void {
    this.selectedCategories.set(categoryIds);
    this.store.dispatch(ProductsActions.loadProducts({ categoryIds }));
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
