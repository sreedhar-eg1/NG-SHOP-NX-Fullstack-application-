import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';

import { CategoriesService } from '../services/categories.service';
import { CategoriesActions } from './categories.actions';
import { catchError, concatMap, map, of, switchMap } from 'rxjs';

@Injectable()
export class CategoriesEffects {
  private actions$ = inject(Actions);
  private categoriesService = inject(CategoriesService);

  loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.loadCategories),
      switchMap(() =>
        this.categoriesService.getCategories().pipe(
          map((categories) =>
            CategoriesActions.loadCategoriesSuccess({ categories }),
          ),
          catchError((err) =>
            of(
              CategoriesActions.loadCategoriesFailure({
                error: err?.message || 'Failed to load categories.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  createCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.createCategory),
      concatMap(({ category }) =>
        this.categoriesService.createCategory(category).pipe(
          map((category) =>
            CategoriesActions.createCategorySuccess({ category }),
          ),
          catchError((err) =>
            of(
              CategoriesActions.createCategoryFailure({
                error: err?.message || 'Failed to create category.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.updateCategory),
      concatMap(({ category }) =>
        this.categoriesService.updateCategory(category).pipe(
          map((category) =>
            CategoriesActions.updateCategorySuccess({ category }),
          ),
          catchError((err) =>
            of(
              CategoriesActions.updateCategoryFailure({
                error: err?.message || 'Failed to update category.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deleteCategory$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.deleteCategory),
      concatMap(({ categoryId }) =>
        this.categoriesService.deleteCategory(categoryId).pipe(
          map((categoryId) =>
            CategoriesActions.deleteCategorySuccess({
              categoryId: categoryId as string,
            }),
          ),
          catchError((err) =>
            of(
              CategoriesActions.deleteCategoryFailure({
                error: err?.message || 'Failde to delete category.',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
