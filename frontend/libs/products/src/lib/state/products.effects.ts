import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';

import { ProductsActions } from './products.actions';

import { ProductsService } from '../services/products.service';
import { catchError, map, of, switchMap } from 'rxjs';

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
}
