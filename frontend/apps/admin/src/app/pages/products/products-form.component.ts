import { Location } from '@angular/common';
import {
  Component,
  effect,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToolbarModule } from 'primeng/toolbar';
import { SelectModule } from 'primeng/select';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TextareaModule } from 'primeng/textarea';

import {
  CategoriesActions,
  categoriesFeature,
  ProductsActions,
  productsFeature,
} from '@frontend/products';

@Component({
  selector: 'admin-products-form',
  imports: [
    ReactiveFormsModule,
    ToolbarModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    SelectModule,
    ToggleSwitchModule,
  ],
  templateUrl: './products-form.component.html',
  styleUrl: './products-form.component.css',
})
export class ProductsFormComponent implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private location = inject(Location);

  id = input<string>();
  categories = this.store.selectSignal(categoriesFeature.selectAll);
  selectedProduct = this.store.selectSignal(
    productsFeature.selectSelectedProduct,
  );
  loading = this.store.selectSignal(productsFeature.selectLoading);

  imagePreview = signal<string | ArrayBuffer | null>(null);
  private selectedFile: File | null = null;

  form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    brand: ['', Validators.required],
    price: [0, Validators.required],
    category: ['', Validators.required],
    countInStock: [0, Validators.required],
    description: ['', Validators.required],
    richDescription: [''],
    isFeatured: [false],
  });

  constructor() {
    effect(() => {
      const product = this.selectedProduct();
      if (product && this.id()) {
        const categoryId =
          typeof product.category === 'object'
            ? (product.category?.id ?? '')
            : (product.category ?? '');

        this.form.patchValue({
          name: product.name,
          brand: product.brand,
          price: product.price,
          category: categoryId,
          countInStock: product.countInStock,
          description: product.description,
          richDescription: product.richDescription,
          isFeatured: product.isFeatured,
        });

        if (product.image) this.imagePreview.set(product.image);
      }
    });
  }

  ngOnInit(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
    const productId = this.id();
    if (productId) {
      this.store.dispatch(ProductsActions.loadProductByID({ productId }));
    }
  }

  onImageUpload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.selectedFile = file;

    const reader = new FileReader();
    reader.onload = () => this.imagePreview.set(reader.result);
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const formData = new FormData();

    Object.entries(raw).forEach(([key, value]) =>
      formData.append(key, String(value)),
    );
    if (this.selectedFile) formData.append('image', this.selectedFile);

    const productId = this.id();
    if (productId) {
      this.store.dispatch(
        ProductsActions.updateProduct({ productId, formData }),
      );
    } else {
      this.store.dispatch(ProductsActions.createProduct({ formData }));
    }

    this.goBack();
  }

  goBack(): void {
    this.location.back();
  }
}
