import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { ProductsActions } from './products.actions';

import { Product } from '../models/product.model';

export interface ProductsState extends EntityState<Product> {
  selectedProductId: string | null;
  selectedCategoryIds: string[];
  loading: boolean;
  error: string | null;
}

const productsAdapter = createEntityAdapter<Product>({
  selectId: (product) => product.id ?? '',
});

const initialState: ProductsState = productsAdapter.getInitialState({
  selectedProductId: null,
  selectedCategoryIds: [],
  loading: false,
  error: null,
});

export const productsFeature = createFeature({
  name: 'products',
  reducer: createReducer(
    initialState,
    on(
      ProductsActions.loadProducts,
      ProductsActions.loadProductByID,
      ProductsActions.createProduct,
      ProductsActions.updateProduct,
      ProductsActions.deleteProduct,
      (state) => ({ ...state, loading: true, error: null }),
    ),

    // Preserve category filter metadata when loading filtered products
    on(ProductsActions.loadProducts, (state, { categoryIds }) => ({
      ...state,
      selectedCategoryIds: categoryIds ?? state.selectedCategoryIds,
    })),

    // Preserve selectedProductId when loading single product
    on(ProductsActions.loadProductByID, (state, { productId }) => ({
      ...state,
      selectedProductId: productId,
    })),

    on(ProductsActions.setCategoryFilter, (state, { categoryIds }) => ({
      ...state,
      selectedCategoryIds: categoryIds,
    })),

    on(ProductsActions.loadProductsSuccess, (state, { products }) =>
      productsAdapter.setAll(products, { ...state, loading: false }),
    ),
    on(ProductsActions.loadProductByIDSuccess, (state, { product }) =>
      productsAdapter.upsertOne(product, { ...state, loading: false }),
    ),
    on(ProductsActions.createProductSuccess, (state, { product }) =>
      productsAdapter.addOne(product, { ...state, loading: false }),
    ),
    on(ProductsActions.updateProductSuccess, (state, { product }) =>
      productsAdapter.updateOne(
        { id: product.id ?? '', changes: product },
        { ...state, loading: false },
      ),
    ),
    on(ProductsActions.deleteProductSuccess, (state, { productId }) =>
      productsAdapter.removeOne(productId, { ...state, loading: false }),
    ),

    on(ProductsActions.addReview, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ProductsActions.addReviewSuccess, (state, { product }) =>
      productsAdapter.upsertOne(product, {
        ...state,
        loading: false,
        error: null,
      }),
    ),
    on(ProductsActions.addReviewFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(ProductsActions.decrementStock, (state, { items }) => {
      const updates = items
        .map(({ productId, quantity }) => {
          const existing = state.entities[productId];
          if (!existing) return null;

          return {
            id: productId,
            changes: {
              countInStock: Math.max(0, existing.countInStock - quantity),
            },
          };
        })
        .filter((u): u is NonNullable<typeof u> => u !== null);

      return productsAdapter.updateMany(updates, state);
    }),

    on(
      ProductsActions.loadProductsFailure,
      ProductsActions.loadProductByIDFailure,
      ProductsActions.createProductFailure,
      ProductsActions.updateProductFailure,
      ProductsActions.deleteProductFailure,
      (state, { error }) => ({ ...state, loading: false, error }),
    ),
  ),
  extraSelectors: ({ selectProductsState, selectSelectedProductId }) => {
    const adapterSelector = productsAdapter.getSelectors(selectProductsState);

    return {
      ...adapterSelector,
      selectSelectedProduct: createSelector(
        adapterSelector.selectEntities,
        selectSelectedProductId,
        (entities, selectedId) =>
          selectedId ? (entities[selectedId] ?? null) : null,
      ),
      selectFeaturedProduct: createSelector(
        adapterSelector.selectAll,
        (products) => products.filter((product) => product.isFeatured),
      ),
    };
  },
});
