import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ProductsActions, productsFeature } from '@frontend/products';

@Component({
  selector: 'admin-products-list',
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    ToolbarModule,
    TableModule,
    TagModule,
    ButtonModule,
  ],
  templateUrl: './products-list.component.html',
  styleUrl: './products-list.component.css',
})
export class ProductsListComponent implements OnInit {
  private store = inject(Store);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  products = this.store.selectSignal(productsFeature.selectAll);
  loading = this.store.selectSignal(productsFeature.selectLoading);

  ngOnInit(): void {
    this.store.dispatch(ProductsActions.loadProducts({}));
  }

  deleteProduct(productId: string): void {
    this.confirmationService.confirm({
      message: 'Delete this product permanently?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.store.dispatch(ProductsActions.deleteProduct({ productId }));
        this.messageService.add({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Product removed',
        });
      },
    });
  }
}
