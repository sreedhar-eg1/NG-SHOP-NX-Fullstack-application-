import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';

import { ORDER_STATUS, OrderActions, ordersFeature } from '@frontend/orders';
import { authFeature } from '@frontend/users';

@Component({
  selector: 'eshop-my-orders',
  imports: [RouterLink, DatePipe, CurrencyPipe, SkeletonModule, TagModule],
  templateUrl: './my-orders.component.html',
  styleUrl: './my-orders.component.css',
})
export class MyOrdersComponent {
  private store = inject(Store);

  userId = this.store.selectSignal(authFeature.selectUserId);
  orders = this.store.selectSignal(ordersFeature.selectAll);
  loading = this.store.selectSignal(ordersFeature.selectLoading);

  orderStatus = ORDER_STATUS;

  constructor() {
    effect(() => {
      const userId = this.userId();
      if (userId) {
        this.store.dispatch(OrderActions.loadUserOrder({ userId }));
      }
    });
  }
}
