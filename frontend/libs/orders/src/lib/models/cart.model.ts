import { Product } from '@frontend/products';

export interface CartItem {
  productId: string;
  quantity: number;
  product?: Product; // Optional hydrated product details for Cart Summary UI
}

export interface Cart {
  items: CartItem[];
}
