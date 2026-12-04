import { createActionGroup, props } from '@ngrx/store';

import { Product } from '../models/product.model';

export const ProductsActions = createActionGroup({
  source: 'Products API',
  events: {
    'Load Products': props<{ categoryIds?: string[] }>(),
    'Load Products Success': props<{ products: Product[] }>(),
    'Load Products Failure': props<{ error: string }>(),

    'Load Product By ID': props<{ productId: string }>(),
    'Load Product By ID Success': props<{ product: Product }>(),
    'Load Product By ID Failure': props<{ error: string }>(),

    'Set Category Filter': props<{ categoryIds: string[] }>(),

    'Create Product': props<{ formData: FormData }>(),
    'Create Product Success': props<{ product: Product }>(),
    'Create Product Failure': props<{ error: string }>(),

    'Update Product': props<{ productId: string; formData: FormData }>(),
    'Update Product Success': props<{ product: Product }>(),
    'Update Product Failure': props<{ error: string }>(),

    'Delete Product': props<{ productId: string }>(),
    'Delete Product Success': props<{ productId: string }>(),
    'Delete Product Failure': props<{ error: string }>(),

    'Add Review': props<{
      productId: string;
      review: { rating: number; comment: string };
    }>(),
    'Add Review Success': props<{ product: Product }>(),
    'Add Review Failure': props<{ error: string }>(),

    'Decrement Stock': props<{
      items: Array<{ productId: string; quantity: number }>;
    }>(),
  },
});
