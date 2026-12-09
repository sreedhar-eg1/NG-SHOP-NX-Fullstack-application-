import { Component, computed, inject, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';

import { ORDER_STATUS, OrderActions, ordersFeature } from '@frontend/orders';
import { ProductsActions, productsFeature } from '@frontend/products';
import { UsersActions, usersFeature } from '@frontend/users';
import { ChartOptions } from 'chart.js';

@Component({
  selector: 'admin-dashboard',
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    ButtonModule,
    TagModule,
    TableModule,
    ChartModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private store = inject(Store);

  orders = this.store.selectSignal(ordersFeature.selectAll);
  products = this.store.selectSignal(productsFeature.selectAll);
  users = this.store.selectSignal(usersFeature.selectAll);

  totalRevenue = computed(() =>
    this.orders()
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalPrice ?? 0), 0),
  );

  lowStockProducts = computed(() =>
    this.products()
      .filter((p) => (p.countInStock ?? 0) <= 5)
      .sort((a, b) => (a.countInStock ?? 0) - (b.countInStock ?? 0))
      .slice(0, 5),
  );

  recentOrders = computed(() =>
    [...this.orders()]
      .sort((a, b) => {
        const dateA = a.dateOrdered ? new Date(a.dateOrdered).getTime() : 0;
        const dateB = b.dateOrdered ? new Date(b.dateOrdered).getTime() : 0;

        return dateB - dateA;
      })
      .slice(0, 5),
  );

  // Build 6-month trailing buckets dynamically from current date
  revenueChartData = computed(() => {
    const now = new Date();
    const buckets: Array<{ key: string; label: string; total: number }> = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const label = d.toLocaleString('en-US', {
        month: 'short',
        year: '2-digit',
      });
      buckets.push({ key, label, total: 0 });
    }

    for (const order of this.orders()) {
      if (order.status === 'Cancelled' || !order.dateOrdered) continue;

      const d = new Date(order.dateOrdered);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const bucket = buckets.find((b) => b.key === key);

      if (bucket) {
        bucket.total += order.totalPrice ?? 0;
      }
    }

    return {
      labels: buckets.map((b) => b.label),
      datasets: [
        {
          label: 'Revenue ($)',
          data: buckets.map((b) => Number(b.total.toFixed(2))),
          backgroundColor: '#3B82F6',
          borderRadius: 6,
        },
      ],
    };
  });

  statusChartData = computed(() => {
    const counts: Record<string, number> = {};

    for (const order of this.orders()) {
      const label = this.getStatusLabel(order.status);
      counts[label] = (counts[label] ?? 0) + 1;
    }

    const labels = Object.keys(counts);
    return {
      labels,
      datasets: [
        {
          data: labels.map((l) => counts[l]),
          backgroundColor: [
            '#F59E0B',
            '#3B82F6',
            '#8B5CF6',
            '#10B981',
            '#EF4444',
          ],
        },
      ],
    };
  });

  readonly barChartOptions: ChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: true },
    },
  };

  readonly doughnutChartOptions: ChartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.store.dispatch(OrderActions.loadDashboardStats());
    this.store.dispatch(ProductsActions.loadProducts({}));
    this.store.dispatch(UsersActions.loadUsers());
  }

  getStatusLabel(status?: string): string {
    if (!status) return 'Pending';
    return ORDER_STATUS[status].label ?? status;
  }

  getStatusSeverity(
    status?: string,
  ): 'success' | 'info' | 'warn' | 'danger' | 'secondary' {
    if (!status) return 'warn';
    return (
      (ORDER_STATUS[status]?.color as
        | 'success'
        | 'info'
        | 'warn'
        | 'danger'
        | 'secondary') ?? 'info'
    );
  }
}
