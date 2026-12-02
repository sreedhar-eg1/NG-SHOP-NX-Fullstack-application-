import { Component, effect, inject, input, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Location } from '@angular/common';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { ToolbarModule } from 'primeng/toolbar';
import { ColorPickerModule } from 'primeng/colorpicker';
import { CategoriesActions, categoriesFeature } from '@frontend/products';

@Component({
  selector: 'admin-categories-form',
  imports: [
    ReactiveFormsModule,
    ColorPickerModule,
    InputTextModule,
    ButtonModule,
    ToolbarModule,
  ],
  templateUrl: './categories-form.component.html',
  styleUrl: './categories-form.component.css',
})
export class CategoriesFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private location = inject(Location);

  id = input.required<string>();
  loading = this.store.selectSignal(categoriesFeature.selectLoading);
  entities = this.store.selectSignal(categoriesFeature.selectEntities);

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    icon: ['', Validators.required],
    color: ['#6366f1'],
  });

  constructor() {
    effect(() => {
      const categoryId = this.id();
      const category = categoryId ? this.entities()[categoryId] : null;
      if (category) {
        this.form.patchValue({
          name: category.name,
          icon: category.icon || 'pi-tag',
          color: category.color || '#6366f1',
        });
      }
    });
  }

  ngOnInit(): void {
    if (this.id()) {
      this.store.dispatch(CategoriesActions.loadCategories());
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const payload = this.form.getRawValue();
    const categoryId = this.id();

    if (categoryId) {
      this.store.dispatch(
        CategoriesActions.updateCategory({
          category: { id: categoryId, ...payload },
        }),
      );
    } else {
      this.store.dispatch(
        CategoriesActions.createCategory({ category: payload }),
      );
    }

    this.goBack();
  }

  goBack(): void {
    this.location.back();
  }
}
