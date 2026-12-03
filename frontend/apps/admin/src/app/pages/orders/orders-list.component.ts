import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ConfirmationService, MessageService } from 'primeng/api';

import { ORDER_STATUS, OrderActions, ordersFeature } from '@frontend/orders';

@Component({
  selector: 'admin-orders-list',
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    TagModule,
    TableModule,
    ButtonModule,
  ],
  templateUrl: './orders-list.component.html',
  styleUrl: './orders-list.component.css',
})
export class OrdersListComponent implements OnInit {
  private store = inject(Store);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  orders = this.store.selectSignal(ordersFeature.selectAll);
  loading = this.store.selectSignal(ordersFeature.selectLoading);
  orderStatus = ORDER_STATUS;

  ngOnInit(): void {
    this.store.dispatch(OrderActions.loadOrders());
  }

  deleteOrder(orderId: string): void {
    this.confirmationService.confirm({
      message: 'Delete this order?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.store.dispatch(OrderActions.deleteOrder({ orderId }));
        this.messageService.add({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Order deleted',
        });
      },
    });
  }
}
