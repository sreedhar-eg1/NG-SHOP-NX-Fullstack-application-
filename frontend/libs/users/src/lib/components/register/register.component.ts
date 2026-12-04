import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';

import { authFeature } from '../../state/auth.reducer';
import { MessageModule } from 'primeng/message';
import { RouterLink } from '@angular/router';
import { AuthAction } from '../../state/auth.actions';

@Component({
  selector: 'ngshop-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private store = inject(Store);
  private fb = inject(FormBuilder);

  loading = this.store.selectSignal(authFeature.selectLoading);
  error = this.store.selectSignal(authFeature.selectError);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
    city: [''],
    country: [''],
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    this.store.dispatch(
      AuthAction.register({ user: { ...raw, isAdmin: false } }),
    );
  }
}
