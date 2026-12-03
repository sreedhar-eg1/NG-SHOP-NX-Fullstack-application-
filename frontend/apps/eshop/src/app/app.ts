import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

import { Store } from '@ngrx/store';

import { AuthAction } from '@frontend/users';

@Component({
  imports: [RouterModule],
  selector: 'eshop-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  private store = inject(Store)

  ngOnInit(): void {
      this.store.dispatch(AuthAction.buildUserSession())
  }
}
