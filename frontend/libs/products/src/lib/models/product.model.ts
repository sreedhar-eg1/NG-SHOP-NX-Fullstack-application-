import { Category } from './category.model';

export interface ProductReview {
  _id?: string;
  id: string;
  user: string;
  name: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export interface Product {
  id?: string;
  name: string;
  description: string;
  richDescription?: string;
  image?: string;
  images?: string[];
  brand?: string;
  price: number;
  category?: Category | string;
  countInStock: number;
  rating?: number;
  numReviews?: number;
  isFeatured?: boolean;
  reviews?: ProductReview[];
  dateCreated?: string;
}
