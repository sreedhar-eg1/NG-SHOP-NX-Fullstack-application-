import { CurrencyPipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Store } from '@ngrx/store';

import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { TagModule } from 'primeng/tag';

import { ProductsActions, productsFeature } from '@frontend/products';
import { CartActions } from '@frontend/orders';

@Component({
  selector: 'eshop-product-detail',
  imports: [
    FormsModule,
    CurrencyPipe,
    TagModule,
    InputNumberModule,
    ButtonModule,
  ],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent implements OnInit {
  private store = inject(Store);
  private messageService = inject(MessageService);

  id = input.required<string>();
  product = this.store.selectSignal(productsFeature.selectSelectedProduct);

  quantity = signal(1);
  activeImage = signal<string | null>(null);

  ngOnInit(): void {
    const productId = this.id();
    this.store.dispatch(ProductsActions.loadProductByID({ productId }));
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
}
