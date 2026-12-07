import { CurrencyPipe } from '@angular/common';
import { Component, computed, effect, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Store } from '@ngrx/store';

import { cartFeature, OrderActions, ordersFeature } from '@frontend/orders';
import { authFeature, UsersActions, usersFeature } from '@frontend/users';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'eshop-checkout',
  imports: [ReactiveFormsModule, CurrencyPipe, ButtonModule, InputTextModule, MessageModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css',
})
export class CheckoutComponent {
  private store = inject(Store);
  private fb = inject(FormBuilder);

  canceled = input<string>()

  cartItems = this.store.selectSignal(cartFeature.selectItems);
  totalPrice = this.store.selectSignal(cartFeature.selectCartTotalPrice);
  userId = this.store.selectSignal(authFeature.selectUserId);
  userEntities = this.store.selectSignal(usersFeature.selectEntities);
  loading = this.store.selectSignal(ordersFeature.selectLoading);

  currentUser = computed(() => {
    const id = this.userId();
    return id ? (this.userEntities()[id] ?? null) : null;
  });

  form = this.fb.nonNullable.group({
    phone: ['', Validators.required],
    shippingAddress1: ['', Validators.required],
    shippingAddress2: [''],
    zip: ['', Validators.required],
    city: ['', Validators.required],
    country: ['', Validators.required],
  });

  constructor() {
    // 1. Fetch user profile if not yet loaded in usersFeature
    effect(() => {
      const id = this.userId();
      if (id && !this.userEntities()[id]) {
        this.store.dispatch(UsersActions.loadUserById({ userId: id }));
      }
    });

    // 2. Patch shipping fields once user profile arrives
    effect(() => {
      const user = this.currentUser();
      if (user && this.form.pristine) {
        this.form.patchValue(
          {
            phone: user.phone || '',
            shippingAddress1: user.street || '',
            shippingAddress2: user.apartment || '',
            zip: user.zip || '',
            city: user.city || '',
            country: user.country || '',
          },
          { emitEvent: false },
        );
      }
    });
  }

  placeOrder(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();

    this.store.dispatch(
      OrderActions.startStripeCheckout({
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
