import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const WishlistActions = createActionGroup({
  source: 'Wishlist',
  events: {
    'Add Wishlist Item': props<{ productId: string }>(),
    'Toggle Wishlist Item': props<{ productId: string }>(),
    'Remove Wishlist Item': props<{ productId: string }>(),
    'Clear Wislist': emptyProps(),
  },
});
