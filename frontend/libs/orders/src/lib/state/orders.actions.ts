import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { Order } from '../models/order.model';

export const OrderActions = createActionGroup({
  source: 'Orders API',
  events: {
    'Load Orders': emptyProps(),
    'Load Orders Success': props<{ orders: Order[] }>(),
    'Load Orders Failure': props<{ error: string }>(),

    'Load Order By ID': props<{ orderId: string }>(),
    'Load Order By ID Success': props<{ order: Order }>(),
    'Load Order By ID Failure': props<{ error: string }>(),

    'Load User Order': props<{ userId: string }>(),
    'Load User Order Success': props<{ orders: Order[] }>(),
    'Load User Order Failure': props<{ error: string }>(),

    'Create Order': props<{ order: Order }>(),
    'Create Order Success': props<{ order: Order }>(),
    'Create Order Failure': props<{ error: string }>(),

    'Update Order Status': props<{ orderId: string; status: string }>(),
    'Update Order Status Success': props<{ order: Order }>(),
    'Update Order Status Failure': props<{ error: string }>(),

    'Delete Order': props<{ orderId: string }>(),
    'Delete Order Success': props<{ orderId: string }>(),
    'Delete Order Failure': props<{ error: string }>(),

    'Load Dashboard Stats': emptyProps(),
    'Load Dashboard Stats Success': props<{
      totalSales: number;
      orderCount: number;
    }>(),
    'Load Dashboard Stats Failure': props<{ error: string }>(),

    'Start Stripe Checkout': props<{ order: Order }>(),
    'Start Stripe Checkout Failure': props<{ error: string }>(),
  },
});
