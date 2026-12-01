import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { CartItem } from '../models/cart.model';

export const CartActions = createActionGroup({
  source: 'Cart',
  events: {
    'Add Item': props<{ item: CartItem }>(),
    'Update Qunatity': props<{ productId: string; quantity: number }>(),
    'Remove Item': props<{ productId: string }>(),
    'clear Cart': emptyProps(),
  },
});
