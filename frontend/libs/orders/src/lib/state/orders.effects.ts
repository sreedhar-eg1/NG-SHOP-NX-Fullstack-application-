import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { Actions, createEffect, ofType } from '@ngrx/effects';

import { catchError, map, of, switchMap } from 'rxjs';

import { OrdersService } from '../services/orders.service';

import { OrderActions } from './orders.actions';

@Injectable()
export class OrdersEffects {
  private actions$ = inject(Actions);
  private ordersService = inject(OrdersService);
  private router = inject(Router);

  loadOrders$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadOrders),
      switchMap(() =>
        this.ordersService.getOrders().pipe(
          map((orders) => OrderActions.loadOrdersSuccess({ orders })),
          catchError((err) =>
            of(
              OrderActions.loadOrdersFailure({
                error: err?.message || 'Failed to load orders.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  loadOrderById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadOrderByID),
      switchMap(({ orderId }) =>
        this.ordersService.getOrder(orderId).pipe(
          map((order) => OrderActions.loadOrderByIDSuccess({ order })),
          catchError((err) =>
            of(
              OrderActions.loadOrderByIDFailure({
                error: err?.message || 'Failed to load order by its ID.',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
