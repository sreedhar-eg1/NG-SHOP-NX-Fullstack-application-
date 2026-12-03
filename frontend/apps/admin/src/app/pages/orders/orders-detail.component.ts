import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ORDER_STATUS, OrderActions, ordersFeature } from '@frontend/orders';

import { Store } from '@ngrx/store';
import { MessageService } from 'primeng/api';

import { FieldsetModule } from 'primeng/fieldset';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'admin-orders-detail',
  imports: [FormsModule, CurrencyPipe, DatePipe, FieldsetModule, SelectModule],
  templateUrl: './orders-detail.component.html',
  styleUrl: './orders-detail.component.css',
})
export class OrdersDetailComponent implements OnInit {
  private store = inject(Store);
  private messageService = inject(MessageService);

  id = input.required<string>();
  order = this.store.selectSignal(ordersFeature.selectSelectedOrder);

  statusOptions = Object.keys(ORDER_STATUS).map((key) => ({
    label: ORDER_STATUS[key].label,
    value: key,
  }));

  ngOnInit(): void {
    const orderId = this.id();
    this.store.dispatch(OrderActions.loadOrderByID({ orderId }));
  }

  onStatusChange(status: string): void {
    this.store.dispatch(
      OrderActions.updateOrderStatus({ orderId: this.id(), status }),
    );
    this.messageService.add({
      severity: 'success',
      summary: 'Updated',
      detail: `Status changed to ${status}`,
    });
  }
}
