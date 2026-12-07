import { Component, inject, input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';

import { OrderActions, PENDING_ORDER_KEY } from '@frontend/orders';

@Component({
  selector: 'eshop-order-success',
  imports: [RouterLink, ButtonModule],
  templateUrl: './order-success.component.html',
  styleUrl: './order-success.component.css',
})
export class OrderSuccessComponent implements OnInit {
  private store = inject(Store);

  session_id = input<string | undefined>(undefined);

  ngOnInit(): void {
    const rawOrder = sessionStorage.getItem(PENDING_ORDER_KEY);
    if (rawOrder && this.session_id()) {
      sessionStorage.removeItem(PENDING_ORDER_KEY);
      this.store.dispatch(
        OrderActions.createOrder({ order: JSON.parse(rawOrder) }),
      );
    }
  }
}
