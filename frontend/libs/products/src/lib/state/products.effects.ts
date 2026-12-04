import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';

import { ProductsActions } from './products.actions';

import { ProductsService } from '../services/products.service';
import { catchError, concatMap, map, of, switchMap } from 'rxjs';

@Injectable()
export class ProductsEffects {
  private actions$ = inject(Actions);
  private productsService = inject(ProductsService);

  loadProducts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProducts),
      switchMap(({ categoryIds }) =>
        this.productsService.getProducts(categoryIds).pipe(
          map((products) => ProductsActions.loadProductsSuccess({ products })),
          catchError((err) =>
            of(
              ProductsActions.loadProductsFailure({
                error: err?.message || 'Failed to load products.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  // Automatically re-fetch filtered products whenever selectedCategoryIds changes
  filterProductsByCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.setCategoryFilter),
      map(({ categoryIds }) => ProductsActions.loadProducts({ categoryIds })),
    ),
  );

  loadProductById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.loadProductByID),
      switchMap(({ productId }) =>
        this.productsService.getProduct(productId).pipe(
          map((product) => ProductsActions.loadProductByIDSuccess({ product })),
          catchError((err) =>
            of(
              ProductsActions.loadProductByIDFailure({
                error: err?.message || 'Failed to load product.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  createProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.createProduct),
      concatMap(({ formData }) =>
        this.productsService.createProduct(formData).pipe(
          map((product) => ProductsActions.createProductSuccess({ product })),
          catchError((err) =>
            of(
              ProductsActions.createProductFailure({
                error: err?.message || 'Failed to create product.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.updateProduct),
      concatMap(({ productId, formData }) =>
        this.productsService.updateProduct(productId, formData).pipe(
          map((product) => ProductsActions.updateProductSuccess({ product })),
          catchError((err) =>
            of(
              ProductsActions.updateProductFailure({
                error: err?.message || 'Failed to update product.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deleteProduct$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.deleteProduct),
      concatMap(({ productId }) =>
        this.productsService.deleteProduct(productId).pipe(
          map((productId) =>
            ProductsActions.deleteProductSuccess({
              productId: productId as string,
            }),
          ),
          catchError((err) =>
            of(
              ProductsActions.deleteProductFailure({
                error: err?.message || 'Failed to delete product.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  addReview$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProductsActions.addReview),
      concatMap(({ productId, review }) =>
        this.productsService.addProductReview(productId, review).pipe(
          map((product) => ProductsActions.addReviewSuccess({ product })),
          catchError((err) =>
            of(
              ProductsActions.addReviewFailure({
                error: err?.message || 'Failed to add review.',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
