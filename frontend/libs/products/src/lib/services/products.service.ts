import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';

import { environment } from '@frontend/ui';
import { Observable } from 'rxjs';

import { Product } from '../models/product.model';

@Service()
export class ProductsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/products`;

  getProducts(categoryFilters?: string[]): Observable<Product[]> {
    let params = new HttpParams();

    if (categoryFilters && categoryFilters.length > 0) {
      params = params.append('categories', categoryFilters.join(','));
    }

    return this.http.get<Product[]>(this.apiUrl, {
      params,
    });
  }

  getProduct(productId: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${productId}`);
  }

  createProduct(product: FormData): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  updateProduct(productId: string, productData: FormData): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${productId}`, productData);
  }

  uploadGalleryImages(
    productId: string,
    galleryData: FormData,
  ): Observable<Product> {
    return this.http.put<Product>(
      `${this.apiUrl}/gallery-images/${productId}`,
      galleryData,
    );
  }

  deleteProduct(productId: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${productId}`);
  }

  getProductsCount(): Observable<{ productCount: number }> {
    return this.http.get<{ productCount: number }>(`${this.apiUrl}/get/count`);
  }

  getFeaturedProducts(count: number): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/get/featured/${count}`);
  }

  addProductReview(
    productId: string,
    review: { rating: number; comment: string },
  ): Observable<Product> {
    return this.http.post<Product>(
      `${this.apiUrl}/${productId}/reviews`,
      review,
    );
  }
}
