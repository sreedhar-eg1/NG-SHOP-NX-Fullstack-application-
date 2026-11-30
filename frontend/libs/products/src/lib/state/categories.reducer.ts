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

    // on(
    //   CategoriesActions.loadCategories,
    //   CategoriesActions.createCategory,
    //   CategoriesActions.updateCategory,
    //   CategoriesActions.deleteCategory,
    //   (state) => ({ ...state, loading: false }),
    // ),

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

    on(CategoriesActions.createCategory, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(CategoriesActions.createCategorySuccess, (state, { category }) =>
      categoriesAdapter.addOne(category, { ...state, loading: false }),
    ),
    on(CategoriesActions.createCategoryFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(CategoriesActions.updateCategory, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(CategoriesActions.updateCategorySuccess, (state, { category }) =>
      categoriesAdapter.updateOne(
        { id: category.id ?? '', changes: category },
        { ...state, loading: false },
      ),
    ),
    on(CategoriesActions.updateCategoryFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(CategoriesActions.deleteCategory, (state) => ({
      ...state,
      loading: false,
      error: null,
    })),
    on(CategoriesActions.deleteCategorySuccess, (state, { categoryId }) =>
      categoriesAdapter.removeOne(categoryId, { ...state, loading: false }),
    ),
    on(CategoriesActions.deleteCategoryFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    // on(
    //   CategoriesActions.loadCategoriesFailure,
    //   CategoriesActions.createCategoryFailure,
    //   CategoriesActions.updateCategoryFailure,
    //   CategoriesActions.deleteCategoryFailure,
    //   (state, { error }) => ({
    //     ...state,
    //     loading: false,
    //     error
    //   })
    // )
  ),
  extraSelectors: ({ selectCategoryState }) =>
    categoriesAdapter.getSelectors(selectCategoryState),
});


// export const categoriesFeature = createFeature({
//   name: 'categories',
//   reducer: createReducer(
//     initialState,

//     // 1. All Request Actions -> Start Loader & Clear Previous Error
//     on(
//       CategoriesActions.loadCategories,
//       CategoriesActions.createCategory,
//       CategoriesActions.updateCategory,
//       CategoriesActions.deleteCategory,
//       (state) => ({
//         ...state,
//         loading: true,
//         error: null
//       })
//     ),

//     // 2. Individual Success Actions -> Update Entity Collection & Stop Loader
//     on(CategoriesActions.loadCategoriesSuccess, (state, { categories }) =>
//       categoriesAdapter.setAll(categories, { ...state, loading: false })
//     ),
//     on(CategoriesActions.createCategorySuccess, (state, { category }) =>
//       categoriesAdapter.addOne(category, { ...state, loading: false })
//     ),
//     on(CategoriesActions.updateCategorySuccess, (state, { category }) =>
//       categoriesAdapter.updateOne(
//         { id: category.id ?? '', changes: category },
//         { ...state, loading: false }
//       )
//     ),
//     on(CategoriesActions.deleteCategorySuccess, (state, { categoryId }) =>
//       categoriesAdapter.removeOne(categoryId, { ...state, loading: false })
//     ),

//     // 3. All Failure Actions -> Stop Loader & Store Error Message
//     on(
//       CategoriesActions.loadCategoriesFailure,
//       CategoriesActions.createCategoryFailure,
//       CategoriesActions.updateCategoryFailure,
//       CategoriesActions.deleteCategoryFailure,
//       (state, { error }) => ({
//         ...state,
//         loading: false,
//         error
//       })
//     )
//   ),
//   extraSelectors: ({ selectCategoriesState }) =>
//     categoriesAdapter.getSelectors(selectCategoriesState)
// });