import { Component, computed, effect, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { PasswordModule } from 'primeng/password';
import { SkeletonModule } from 'primeng/skeleton';
import { InputTextModule } from 'primeng/inputtext';
import { MessageService } from 'primeng/api';

import { authFeature, UsersActions, usersFeature } from '@frontend/users';

@Component({
  selector: 'eshop-profile',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    SkeletonModule,
    PasswordModule,
    InputTextModule,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  userId = this.store.selectSignal(authFeature.selectUserId);
  userEntities = this.store.selectSignal(usersFeature.selectEntities);
  loading = this.store.selectSignal(usersFeature.selectLoading);

  currentUser = computed(() => {
    const id = this.userId();
    return id ? (this.userEntities()[id] ?? null) : null;
  });

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: [''],
    street: [''],
    apartment: [''],
    zip: [''],
    city: [''],
    country: [''],
  });

  constructor() {
    effect(() => {
      const id = this.userId();
      if (id && !this.userEntities()[id]) {
        this.store.dispatch(UsersActions.loadUserById({ userId: id }));
      }
    });

    effect(() => {
      const user = this.currentUser();
      if (user) {
        this.form.patchValue(
          {
            name: user.name || '',
            email: user.email || '',
            phone: user.phone || '',
            street: user.street || '',
            apartment: user.apartment || '',
            zip: user.zip || '',
            city: user.city || '',
            country: user.country || '',
          },
          { emitEvent: false },
        );
        this.form.markAsPristine();
      }
    });
  }

  saveProfile(): void {
    const existing = this.currentUser();
    if (this.form.invalid || !existing?.id) return;

    const raw = this.form.getRawValue();
    const payload = {
      id: existing.id,
      isAdmin: existing.isAdmin ?? false,
      name: raw.name,
      email: raw.email,
      phone: raw.phone,
      street: raw.street,
      apartment: raw.apartment,
      zip: raw.zip,
      city: raw.city,
      country: raw.country,
      ...(raw.password ? { password: raw.password } : {}),
    };

    this.store.dispatch(UsersActions.updateUser({ user: payload }));
    this.form.controls.password.reset('');
    this.form.markAsPristine();

    this.messageService.add({
      severity: 'success',
      summary: 'Profile Updated',
      detail: 'Your account and shipping details have been saved',
    });
  }
}
