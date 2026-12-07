import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const WishlistActions = createActionGroup({
  source: 'Wishlist',
  events: {
    'Toggle Wishlist Item': props<{ productId: string }>(),
    'Remove Wishlist Item': props<{ productId: string }>(),
    'Clear Wislist': emptyProps(),
  },
});
