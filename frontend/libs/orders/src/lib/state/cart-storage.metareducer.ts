import { ActionReducer, INIT, UPDATE } from '@ngrx/store';

import { CartState } from './cart.reducer';

const CART_STORAGE_KEY = 'ngshop_cart_state';

export function cartStorageMetaReducer<T extends { cart?: CartState }>(
  reducer: ActionReducer<T>,
): ActionReducer<T> {
  return (state, action) => {
    // 1. Hydrate cart from localStorage when NgRx initializes
    if (action.type === INIT || action.type === UPDATE) {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        try {
          const parsedCart: CartState = JSON.parse(savedCart);
          const nextState = reducer(state, action);
          return { ...nextState, cart: parsedCart };
        } catch {
          localStorage.removeItem(CART_STORAGE_KEY);
        }
      }
    }

    // 2. Run standard reducer pipeline
    const nextState = reducer(state, action);

    // 3. Persist updated cart slice back to localStorage
    if (nextState.cart && state?.cart !== nextState.cart) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextState.cart));
    }

    return nextState;
  };
}
