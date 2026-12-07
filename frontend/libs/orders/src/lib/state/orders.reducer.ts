import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { Order } from '../models/order.model';
import { createFeature, createReducer, createSelector, on } from '@ngrx/store';
import { OrderActions } from './orders.actions';

export interface OrdersState extends EntityState<Order> {
  selectedOrderId: string | null;
  totalSales: number;
  orderCount: number;
  loading: boolean;
  error: string | null;
}

const ordersAdapter = createEntityAdapter<Order>({
  selectId: (order) => order.id ?? '',
});

const initialOrdersState: OrdersState =
  ordersAdapter.getInitialState<OrdersState>({
    selectedOrderId: null,
    totalSales: 0,
    orderCount: 0,
    loading: false,
    error: null,
  });

export const ordersFeature = createFeature({
  name: 'orders',
  reducer: createReducer(
    initialOrdersState,

    on(
      OrderActions.loadOrders,
      OrderActions.loadOrderByID,
      OrderActions.loadUserOrder,
      OrderActions.createOrder,
      OrderActions.startStripeCheckout,
      OrderActions.updateOrderStatus,
      OrderActions.deleteOrder,
      OrderActions.loadDashboardStats,
      (state) => ({ ...state, loading: true, error: null }),
    ),

    on(OrderActions.loadOrderByID, (state, { orderId }) => ({
      ...state,
      selectedOrderId: orderId,
    })),

    on(OrderActions.loadOrdersSuccess, (state, { orders }) =>
      ordersAdapter.setAll(orders, { ...state, loading: false }),
    ),
    on(OrderActions.loadOrderByIDSuccess, (state, { order }) =>
      ordersAdapter.upsertOne(order, { ...state, loading: false }),
    ),
    on(OrderActions.loadUserOrderSuccess, (state, { orders }) =>
      ordersAdapter.setAll(orders, { ...state, loading: false }),
    ),
    on(OrderActions.createOrderSuccess, (state, { order }) =>
      ordersAdapter.addOne(order, { ...state, loading: false }),
    ),
    on(OrderActions.updateOrderStatusSuccess, (state, { order }) =>
      ordersAdapter.updateOne(
        { id: order.id ?? '', changes: order },
        { ...state, loading: false },
      ),
    ),
    on(OrderActions.deleteOrderSuccess, (state, { orderId }) =>
      ordersAdapter.removeOne(orderId, { ...state, loading: false }),
    ),
    on(
      OrderActions.loadDashboardStatsSuccess,
      (state, { totalSales, orderCount }) => ({
        ...state,
        orderCount,
        totalSales,
        loading: false,
      }),
    ),

    on(
      OrderActions.loadOrdersFailure,
      OrderActions.loadOrderByIDFailure,
      OrderActions.loadUserOrderFailure,
      OrderActions.createOrderFailure,
      OrderActions.startStripeCheckoutFailure,
      OrderActions.updateOrderStatusFailure,
      OrderActions.deleteOrderFailure,
      OrderActions.loadDashboardStatsFailure,
      (state, { error }) => ({ ...state, error, loading: false }),
    ),
  ),

  extraSelectors: ({ selectOrdersState, selectSelectedOrderId }) => {
    const adapterSelectors = ordersAdapter.getSelectors(selectOrdersState);

    return {
      ...adapterSelectors,
      selectSelectedOrder: createSelector(
        adapterSelectors.selectEntities,
        selectSelectedOrderId,
        (entities, selectedId) =>
          selectedId ? (entities[selectedId] ?? null) : null,
      ),
    };
  },
});
