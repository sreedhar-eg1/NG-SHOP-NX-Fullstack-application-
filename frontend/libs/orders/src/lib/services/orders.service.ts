import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '@frontend/ui';

import { Order } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/orders`;

  getOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl);
  }

  getOrder(orderId: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${orderId}`);
  }

  createOrder(order: Order): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, order);
  }

  updateOrderStatus(orderId: string, status: string): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/${orderId}`, { status });
  }

  deleteOrder(orderId: string): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}/${orderId}`);
  }

  getOrdersCount(): Observable<{ orderCount: number }> {
    return this.http.get<{ orderCount: number }>(`${this.apiUrl}/get/count`);
  }

  getTotalSales(): Observable<{ totalsales: number }> {
    return this.http.get<{ totalsales: number }>(
      `${this.apiUrl}/get/totalsales`,
    );
  }

  getUserOrders(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/get/userorders/${userId}`);
  }

  createCheckoutSession(
    orderItems: Array<{ product: string; quantity: number }>,
  ): Observable<{ id: string; url: string }> {
    return this.http.post<{ id: string; url: string }>(
      `${this.apiUrl}/create-checkout-session`,
      { orderItems },
    );
  }
}
