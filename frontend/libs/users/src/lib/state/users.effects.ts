import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { UsersService } from '../services/users.service';
import { UsersActions } from './users.actions';
import { catchError, concatMap, map, of, switchMap } from 'rxjs';

@Injectable()
export class UsersEffects {
  private actions$ = inject(Actions);
  private usersService = inject(UsersService);

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers),
      switchMap(() =>
        this.usersService.getUsers().pipe(
          map((users) => UsersActions.loadUsersSuccess({ users })),
          catchError((err) =>
            of(
              UsersActions.loadUsersFailure({
                error: err?.error?.message || 'Failed to load users.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  loadUserById$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUserById),
      switchMap(({ userId }) =>
        this.usersService.getUser(userId).pipe(
          map((user) => UsersActions.loadUserByIdSuccess({ user })),
          catchError((err) =>
            of(
              UsersActions.loadUserByIdFailure({
                error: err?.message || 'Failed to load user by ID.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  createUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.createUser),
      concatMap(({ user }) =>
        this.usersService.createUser(user).pipe(
          map((user) => UsersActions.createUserSuccess({ user })),
          catchError((err) =>
            of(
              UsersActions.createUserFailure({
                error: err?.message || 'Failed to create user.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.createUser),
      concatMap(({ user }) =>
        this.usersService.updateUser(user).pipe(
          map((updatedUser) =>
            UsersActions.updateUserSuccess({ user: updatedUser }),
          ),
          catchError((err) =>
            of(
              UsersActions.updateUserFailure({
                error: err?.message || 'Failed to update user.',
              }),
            ),
          ),
        ),
      ),
    ),
  );

  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.deleteUser),
      concatMap(({ userId }) =>
        this.usersService.deleteUser(userId).pipe(
          map((userId) =>
            UsersActions.deleteUserSuccess({ userId: userId as string }),
          ),
          catchError((err) =>
            of(
              UsersActions.deleteUserFailure({
                error: err?.message || 'Failed to delete user.',
              }),
            ),
          ),
        ),
      ),
    ),
  );
}
