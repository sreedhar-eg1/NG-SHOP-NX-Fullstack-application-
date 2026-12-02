import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { ToolbarModule } from 'primeng/toolbar';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ConfirmationService, MessageService } from 'primeng/api';

import { CategoriesActions, categoriesFeature } from '@frontend/products';

@Component({
  selector: 'admin-categories-list',
  imports: [RouterLink, ToolbarModule, TableModule, ButtonModule],
  templateUrl: './categories-list.component.html',
  styleUrl: './categories-list.component.css',
})
export class CategoriesListComponent implements OnInit {
  private store = inject(Store);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  categories = this.store.selectSignal(categoriesFeature.selectAll);
  loading = this.store.selectSignal(categoriesFeature.selectLoading);

  ngOnInit(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
  }

  deleteCategory(categoryId: string) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this category?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.store.dispatch(CategoriesActions.deleteCategory({ categoryId }));
        this.messageService.add({
          severity: 'success',
          summary: 'Deleted',
          detail: 'Category removed',
        });
      },
    });
  }
}
