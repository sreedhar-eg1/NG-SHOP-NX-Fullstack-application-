import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { WishlistActions } from './wishlist.actions';
import { productsFeature } from './products.reducer';
import { Product } from '../models/product.model';

export const WISHLIST_STORAGE_KEY = 'ngshop_wishlist';

export interface WishlistState {
  productIds: string[];
}

function loadInitialWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const initialState: WishlistState = {
  productIds: loadInitialWishlist(),
};

export const wishlistFeature = createFeature({
  name: 'wishlist',
  reducer: createReducer(
    initialState,

    on(WishlistActions.toggleWishlistItem, (state, { productId }) => {
      const exists = state.productIds.includes(productId);

      return {
        ...state,
        productIds: exists
          ? state.productIds.filter((id) => id !== productId)
          : [...state.productIds, productId],
      };
    }),

    on(WishlistActions.addWishlistItem, (state, { productId }) => ({
      ...state,
      productIds: state.productIds.includes(productId)
        ? state.productIds
        : [...state.productIds, productId],
    })),

    on(WishlistActions.removeWishlistItem, (state, { productId }) => ({
      ...state,
      productIds: state.productIds.filter((id) => id !== productId),
    })),

    on(WishlistActions.clearWislist, (state) => ({ ...state, productIds: [] })),
  ),
  extraSelectors: ({ selectProductIds }) => ({
    selectWishlistCount: createSelector(selectProductIds, (ids) => ids.length),
    selectWishlistProducts: createSelector(
      selectProductIds,
      productsFeature.selectEntities,
      (ids, products): Product[] =>
        ids.map((id) => products[id]).filter((p): p is Product => Boolean(p)),
    ),
  }),
});
