import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Store } from '@ngrx/store';

import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmationService, MessageService } from 'primeng/api';

import { UsersActions, usersFeature } from '@frontend/users';

@Component({
  selector: 'admin-users-list',
  imports: [RouterLink, TableModule, ToolbarModule, TagModule, ButtonModule],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.css',
})
export class UsersListComponent implements OnInit {
  private store = inject(Store);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);

  users = this.store.selectSignal(usersFeature.selectAll);
  loading = this.store.selectSignal(usersFeature.selectLoading);

  ngOnInit(): void {
    this.store.dispatch(UsersActions.loadUsers());
  }

  deleteUser(userId: string): void {
    this.confirmationService.confirm({
      message: 'Delete this user?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.store.dispatch(UsersActions.deleteUser({ userId }));
        this.messageService.add({
          severity: 'success',
          summary: 'Deleted',
          detail: 'User removed',
        });
      },
    });
  }
}
