import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { Actions, createEffect, ofType } from '@ngrx/effects';

import {
  catchError,
  concatMap,
  exhaustMap,
  forkJoin,
  map,
  mergeMap,
  of,
  switchMap,
  tap,
} from 'rxjs';

import { OrdersService } from '../services/orders.service';

import { OrderActions } from './orders.actions';
import { CartActions } from './cart.actions';
import { ProductsActions } from '@frontend/products';

export const PENDING_ORDER_KEY = 'ngshop_pending_order';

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

  loadUserOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadUserOrder),
      switchMap(({ userId }) =>
        this.ordersService.getUserOrders(userId).pipe(
          map((orders) => OrderActions.loadUserOrderSuccess({ orders })),
          catchError((err) =>
            of(
              OrderActions.loadUserOrderFailure({
                error: err?.message || 'Failed to load user orders.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  createOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.createOrder),
      concatMap(({ order }) =>
        this.ordersService.createOrder(order).pipe(
          map((order) => OrderActions.createOrderSuccess({ order })),
          catchError((err) =>
            of(
              OrderActions.createOrderFailure({
                error: err?.message || 'Failed to create order.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  startStripeCheckout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.startStripeCheckout),
      exhaustMap(({ order }) => {
        const items = (order.orderItems ?? []).map((item) => ({
          product:
            typeof item.product === 'string' ? item.product : item.product.id!,
          quantity: item.quantity,
        }));

        return this.ordersService.createCheckoutSession(items).pipe(
          tap(({ url }) => {
            sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(order));
            window.location.href = url;
          }),
          map(() => ({ type: '[Orders] Redirecting to Stripe' })),
          catchError((err) =>
            of(
              OrderActions.startStripeCheckoutFailure({
                error: err?.message || 'Unable to start Stripe Checkout',
              }),
            ),
          ),
        );
      }),
    ),
  );

  // Automatically clear cart & navigate to Thank You page after successful checkout
  createOrderSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.createOrderSuccess),
      mergeMap(({ order }) => {
        const purchasedItems = (order.orderItems ?? []).map((item) => ({
          productId:
            typeof item.product === 'string' ? item.product : item.product.id!,
          quantity: item.quantity,
        }));

        return [
          CartActions.clearCart(),
          ProductsActions.decrementStock({ items: purchasedItems }),
        ];
      }),
    ),
  );

  updateOrderStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.updateOrderStatus),
      concatMap(({ orderId, status }) =>
        this.ordersService.updateOrderStatus(orderId, status).pipe(
          map((order) => OrderActions.updateOrderStatusSuccess({ order })),
          catchError((err) =>
            of(
              OrderActions.updateOrderStatusFailure({
                error: err?.message || 'Failed to update order status.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deleteOrder$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.deleteOrder),
      concatMap(({ orderId }) =>
        this.ordersService.deleteOrder(orderId).pipe(
          map((orderId) =>
            OrderActions.deleteOrderSuccess({ orderId: orderId as string }),
          ),
          catchError((err) =>
            of(
              OrderActions.deleteOrderFailure({
                error: err?.message || 'Failed to delete order',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  loadDashboardStats$ = createEffect(() =>
    this.actions$.pipe(
      ofType(OrderActions.loadDashboardStats),
      switchMap(() =>
        forkJoin({
          sales: this.ordersService.getTotalSales(),
          count: this.ordersService.getOrdersCount(),
        }).pipe(
          map(({ sales, count }) =>
            OrderActions.loadDashboardStatsSuccess({
              totalSales: sales.totalsales,
              orderCount: count.orderCount,
            }),
          ),
          catchError((err) =>
            of(
              OrderActions.loadDashboardStatsFailure({
                error: err?.message || 'Failed to load order stats.',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
