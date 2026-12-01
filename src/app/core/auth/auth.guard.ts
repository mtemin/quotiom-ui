import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const guestGuard: CanActivateFn = () => {
  if (!inject(AuthService).hasToken()) return true;

  return inject(Router).createUrlTree(['/']);
};

export const authGuard: CanActivateFn = (_route, state) => {
  if (inject(AuthService).hasToken()) return true;

  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
