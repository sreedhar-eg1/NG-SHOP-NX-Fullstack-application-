import { createFeature, createReducer, createSelector, on } from '@ngrx/store';

import { CartActions } from './cart.actions';

import { CartItem } from '../models/cart.model';

export interface CartState {
  items: CartItem[];
}

const initialCartState: CartState = {
  items: [],
};

export const cartFeature = createFeature({
  name: 'cart',
  reducer: createReducer(
    initialCartState,

    on(CartActions.addItem, (state, { item }) => {
      const existingIndex = state.items.findIndex(
        (i) => i.productId === item.productId,
      );
      if (existingIndex > -1) {
        const updatedItems = state.items.map((existing, idx) =>
          existingIndex === idx
            ? {
                ...existing,
                quantity: existing.quantity + item.quantity,
                product: item.product ?? existing.product,
              }
            : existing,
        );

        return { ...state, items: updatedItems };
      }

      return { ...state, items: [...state.items, item] };
    }),

    on(CartActions.updateQunatity, (state, { productId, quantity }) => ({
      ...state,
      items:
        quantity <= 0
          ? state.items.filter((i) => i.productId !== productId)
          : state.items.map((i) =>
              i.productId === productId ? { ...i, quantity } : i,
            ),
    })),

    on(CartActions.removeItem, (state, { productId }) => ({
      ...state,
      items: state.items.filter((i) => i.productId !== productId),
    })),

    on(CartActions.clearCart, () => initialCartState),
  ),
  extraSelectors: ({ selectItems }) => ({
    selectCartCount: createSelector(selectItems, (items) =>
      items.reduce((sum, item) => sum + item.quantity, 0),
    ),
    selectCartTotalPrice: createSelector(selectItems, (items) =>
      items.reduce(
        (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
        0,
      ),
    ),
  }),
});
