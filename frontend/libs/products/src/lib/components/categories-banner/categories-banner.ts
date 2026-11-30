import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { SkeletonModule } from 'primeng/skeleton';
import { MessageModule } from 'primeng/message';

import { categoriesFeature } from '../../state/categories.reducer';
import { CategoriesActions } from '../../state/categories.actions';

@Component({
  selector: 'ngshop-categories-banner',
  imports: [RouterLink, SkeletonModule, MessageModule],
  templateUrl: './categories-banner.html',
  styleUrl: './categories-banner.css',
})
export class CategoriesBanner implements OnInit {
  private store = inject(Store);

  categories = this.store.selectSignal(categoriesFeature.selectAll);
  error = this.store.selectSignal(categoriesFeature.selectError);
  loading = this.store.selectSignal(categoriesFeature.selectLoading);

  ngOnInit(): void {
    this.store.dispatch(CategoriesActions.loadCategories());
  }
}
