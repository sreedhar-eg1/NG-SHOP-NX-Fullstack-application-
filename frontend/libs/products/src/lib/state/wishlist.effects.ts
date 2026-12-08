import { inject, Injectable } from '@angular/core';

import { tap, withLatestFrom } from 'rxjs';

import { Store } from '@ngrx/store';
import { Actions, createEffect, ofType } from '@ngrx/effects';

import { WishlistActions } from './wishlist.actions';
import { WISHLIST_STORAGE_KEY, wishlistFeature } from './wishlist.reducer';

@Injectable()
export class WishlistEffects {
  private actions$ = inject(Actions);
  private store = inject(Store);

  persistWishlist$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          WishlistActions.addWishlistItem,
          WishlistActions.toggleWishlistItem,
          WishlistActions.removeWishlistItem,
          WishlistActions.clearWislist,
        ),
        withLatestFrom(this.store.select(wishlistFeature.selectProductIds)),
        tap(([, productIds]) =>
          localStorage.setItem(
            WISHLIST_STORAGE_KEY,
            JSON.stringify(productIds),
          ),
        ),
      ),
    { dispatch: false },
  );
}
