import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';

import { CategoriesService } from '../services/categories.service';
import { CategoriesActions } from './categories.actions';
import { catchError, map, of, switchMap } from 'rxjs';

@Injectable()
export class CategoryEffects {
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
}
