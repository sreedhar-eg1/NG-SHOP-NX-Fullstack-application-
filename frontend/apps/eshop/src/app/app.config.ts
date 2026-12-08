import {
  ApplicationConfig,
  isDevMode,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { appRoutes } from './app.routes';

import { provideState, provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

// PrimeNG v18/v19+ Theme Setup
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { MessageService } from 'primeng/api';

import {
  AuthEffects,
  authFeature,
  jwtInterceptor,
  UsersEffects,
  usersFeature,
} from '@frontend/users';
import {
  categoriesFeature,
  CategoriesEffects,
  ProductsEffects,
  productsFeature,
  wishlistFeature,
  WishlistEffects,
} from '@frontend/products';
import {
  cartFeature,
  cartStorageMetaReducer,
  OrdersEffects,
  ordersFeature,
} from '@frontend/orders';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(appRoutes, withComponentInputBinding()),

    provideHttpClient(withInterceptors([jwtInterceptor])),

    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: '.app-dark', // Prevents accidental OS dark-mode clash
        },
      },
    }),
    MessageService,

    // Root NgRx Store & DevTools
    provideStore(
      {
        router: routerReducer,
      },
      { metaReducers: [cartStorageMetaReducer] },
    ),
    provideState(authFeature),
    provideState(usersFeature),
    provideState(categoriesFeature),
    provideState(productsFeature),
    provideState(cartFeature),
    provideState(ordersFeature),
    provideState(wishlistFeature),
    provideEffects([
      AuthEffects,
      UsersEffects,
      CategoriesEffects,
      ProductsEffects,
      OrdersEffects,
      WishlistEffects
    ]),
    provideRouterStore(),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: !isDevMode(),
      autoPause: true,
    }),
  ],
};
