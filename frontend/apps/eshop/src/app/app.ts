import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

import { Store } from '@ngrx/store';

import { AuthAction } from '@frontend/users';

import { FooterComponent } from './shared/footer.component';
import { HeaderComponent } from './shared/header.component';

import { ToastModule } from 'primeng/toast';

@Component({
  imports: [RouterModule, FooterComponent, HeaderComponent, ToastModule],
  selector: 'eshop-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private store = inject(Store);

  ngOnInit(): void {
    this.store.dispatch(AuthAction.buildUserSession());
  }
}
