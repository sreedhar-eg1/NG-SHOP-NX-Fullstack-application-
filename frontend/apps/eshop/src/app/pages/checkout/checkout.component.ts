import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { cartFeature, OrderActions, ordersFeature } from '@frontend/orders';
import { authFeature } from '@frontend/users';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'eshop-checkout',
  imports: [ReactiveFormsModule, CurrencyPipe, ButtonModule, InputTextModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  private store = inject(Store);
  private fb = inject(FormBuilder);

  cartItems = this.store.selectSignal(cartFeature.selectItems);
  totalPrice = this.store.selectSignal(cartFeature.selectCartTotalPrice);
  userId = this.store.selectSignal(authFeature.selectUserId);
  loading = this.store.selectSignal(ordersFeature.selectLoading);

  form = this.fb.nonNullable.group({
    phone: ['', Validators.required],
    shippingAddress1: ['', Validators.required],
    shippingAddress2: [''],
    zip: ['', Validators.required],
    city: ['', Validators.required],
    country: ['', Validators.required],
  });

  placeOrder(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();

    this.store.dispatch(
      OrderActions.createOrder({
        order: {
          ...raw,
          status: 'Pending',
          user: this.userId() ?? undefined,
          orderItems: this.cartItems().map((item) => ({
            product: item.productId,
            quantity: item.quantity,
          })),
        },
      }),
    );
  }
}
