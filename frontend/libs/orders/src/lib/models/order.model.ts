import { Product } from '@frontend/products';

export interface OrderItem {
  product: Product | string;
  quantity: number;
}

export interface Order {
  id?: string;
  orderItems: OrderItem[];
  shippingAddress1: string;
  shippingAddress2?: string;
  city: string;
  zip: string;
  country: string;
  phone: string;
  status?: string;
  totalPrice?: number;
  user?: { id: string; name: string; email: string } | string;
  dateOrdered?: string;
}

export const ORDER_STATUS: Record<
  string,
  {
    label: string;
    color: 'info' | 'warning' | 'success' | 'danger' | 'secondary';
  }
> = {
  Pending: { label: 'Pending', color: 'warning' },
  Processed: { label: 'Processed', color: 'info' },
  Shipped: { label: 'Shipped', color: 'info' },
  Delivered: { label: 'Delivered', color: 'success' },
  Failed: { label: 'Failed', color: 'danger' },
};
