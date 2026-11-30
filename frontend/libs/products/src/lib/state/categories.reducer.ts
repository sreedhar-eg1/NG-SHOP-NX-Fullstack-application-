import { createFeature, createReducer, on } from '@ngrx/store';
import { createEntityAdapter, EntityState } from '@ngrx/entity';

import { Category } from '../models/category.model';
import { CategoriesActions } from './categories.actions';

export interface CategoryState extends EntityState<Category> {
  loading: boolean;
  error: string | null;
}

const categoriesAdapter = createEntityAdapter<Category>({
  selectId: (category) => category.id ?? '',
});

const initialState: CategoryState = categoriesAdapter.getInitialState({
  loading: false,
  error: null,
});

export const categoriesFeature = createFeature({
  name: 'category',
  reducer: createReducer(
    initialState,
    on(CategoriesActions.loadCategories, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(CategoriesActions.loadCategoriesSuccess, (state, { categories }) =>
      categoriesAdapter.setAll(categories, { ...state, loading: false }),
    ),
    on(CategoriesActions.loadCategoriesFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(CategoriesActions.createCategorySuccess, (state, { category }) =>
      categoriesAdapter.addOne(category, state),
    ),
    on(CategoriesActions.updateCategorySuccess, (state, { category }) =>
      categoriesAdapter.updateOne(
        { id: category.id ?? '', changes: category },
        state,
      ),
    ),
    on(CategoriesActions.deleteCategorySuccess, (state, { categoryId }) =>
      categoriesAdapter.removeOne(categoryId, state),
    ),
  ),
  extraSelectors: ({ selectCategoryState }) =>
    categoriesAdapter.getSelectors(selectCategoryState),
});
