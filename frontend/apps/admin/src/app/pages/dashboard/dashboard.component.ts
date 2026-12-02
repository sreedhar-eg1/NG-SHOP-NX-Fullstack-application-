import { Component, inject, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

import { Store } from '@ngrx/store';

import { OrderActions, ordersFeature } from '@frontend/orders';
import { ProductsActions, productsFeature } from '@frontend/products';
import { UsersActions, usersFeature } from '@frontend/users';

@Component({
  selector: 'admin-dashboard',
  imports: [CurrencyPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private store = inject(Store);

  orderCount = this.store.selectSignal(ordersFeature.selectOrderCount);
  productsCount = this.store.selectSignal(productsFeature.selectTotal);
  usersCount = this.store.selectSignal(usersFeature.selectTotal);
  totalSales = this.store.selectSignal(ordersFeature.selectTotalSales);

  ngOnInit(): void {
    this.store.dispatch(OrderActions.loadDashboardStats());
    this.store.dispatch(ProductsActions.loadProducts({}));
    this.store.dispatch(UsersActions.loadUsers());
  }
}
