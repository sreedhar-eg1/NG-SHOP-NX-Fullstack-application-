import { Location } from '@angular/common';
import { Component, effect, inject, input, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UsersActions, usersFeature } from '@frontend/users';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ToolbarModule } from 'primeng/toolbar';

@Component({
  selector: 'admin-users-form',
  imports: [
    ReactiveFormsModule,
    ToolbarModule,
    ButtonModule,
    InputTextModule,
    ToggleSwitchModule,
    PasswordModule,
  ],
  templateUrl: './users-form.component.html',
  styleUrl: './users-form.component.css',
})
export class UsersFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private location = inject(Location);

  id = input<string>();
  entities = this.store.selectSignal(usersFeature.selectEntities);
  loading = this.store.selectSignal(usersFeature.selectLoading);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: [''],
    phone: ['', Validators.required],
    country: [''],
    isAdmin: [false],
  });

  constructor() {
    effect(() => {
      const userId = this.id();
      const user = userId ? this.entities()[userId] : null;
      if (user) {
        this.form.patchValue({
          name: user.name,
          email: user.email,
          phone: user.phone,
          country: user.country || '',
          isAdmin: !!user.isAdmin,
        });
      }
    });
  }

  ngOnInit(): void {
    if (this.id()) {
      this.store.dispatch(UsersActions.loadUsers());
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const userId = this.id();

    if (userId) {
      this.store.dispatch(
        UsersActions.updateUser({ user: { id: userId, ...raw } }),
      );
    } else {
      this.store.dispatch(UsersActions.createUser({ user: raw }));
    }

    this.goBack();
  }

  goBack(): void {
    this.location.back();
  }
}
