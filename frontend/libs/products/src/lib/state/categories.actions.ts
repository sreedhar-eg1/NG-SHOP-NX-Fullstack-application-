import { createActionGroup, emptyProps, props } from '@ngrx/store';

import { Category } from '../models/category.model';

export const CategoriesActions = createActionGroup({
  source: 'Categories API',
  events: {
    'Load Categories': emptyProps(),
    'Load Categories Success': props<{ categories: Category[] }>(),
    'Load Categories Failure': props<{ error: string }>(),

    'Create Category': props<{ category: Category }>(),
    'Create Category Success': props<{ category: Category }>(),
    'Create Category Failure': props<{ error: string }>(),

    'Update Category': props<{ category: Category }>(),
    'Update Category Success': props<{ category: Category }>(),
    'Update Category Failure': props<{ error: string }>(),

    'Delete Category': props<{ categoryId: string }>(),
    'Delete Category Success': props<{ categoryId: string }>(),
    'Delete Category Failure': props<{ error: string }>(),
  },
});
