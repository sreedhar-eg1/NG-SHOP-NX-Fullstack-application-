import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Store } from '@ngrx/store';

import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
  AutoCompleteSelectEvent,
} from 'primeng/autocomplete';

import { productsFeature } from '../../state/products.reducer';
import { ProductsActions } from '../../state/products.actions';
import { Product } from '../../models/product.model';

@Component({
  selector: 'ngshop-product-search',
  imports: [FormsModule, CurrencyPipe, AutoCompleteModule],
  templateUrl: './product-search.component.html',
  styleUrl: './product-search.component.css',
})
export class ProductSearchComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  allProducts = this.store.selectSignal(productsFeature.selectAll);

  selectedProduct: Product | string | null = null;
  suggestions = signal<Product[]>([]);
  private lastQuery = '';

  ngOnInit(): void {
    if (this.allProducts().length === 0) {
      this.store.dispatch(ProductsActions.loadProducts({}));
    }
  }

  onSearch(event: AutoCompleteCompleteEvent): void {
    const query = event.query.trim().toLowerCase();
    this.lastQuery = event.query.trim();

    if (!query) {
      this.suggestions.set([]);
      return;
    }

    const matches = this.allProducts()
      .filter((p) => {
        const categoryName =
          typeof p.category === 'object' ? p.category.name : '';

        return (
          p.name.toLowerCase().includes(query) ||
          p.brand?.toLowerCase().includes(query) ||
          categoryName.includes(query)
        );
      })
      .slice(0, 6);

    this.suggestions.set(matches);
  }

  onSelectProduct(event: AutoCompleteSelectEvent): void {
    const product = event.value as Product;
    if (!product.id) return;

    this.selectedProduct = null;
    this.router.navigate(['/products', product.id]);
  }

  onEnterSubmit(): void {
    if (
      typeof this.selectedProduct === 'string' &&
      this.selectedProduct.trim()
    ) {
      const search = this.selectedProduct.trim();
      this.selectedProduct = null;
      this.router.navigate(['/products'], { queryParams: { search } });
    } else if (this.lastQuery && !this.selectedProduct) {
      this.router.navigate(['/products'], {
        queryParams: { search: this.lastQuery },
      });
    }
  }
}
