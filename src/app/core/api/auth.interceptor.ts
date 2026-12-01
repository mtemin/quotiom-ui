import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Injector, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from '../auth/auth.models';
import { AuthService } from '../auth/auth.service';

export { ACCESS_TOKEN_KEY };

const withToken = (req: HttpRequest<unknown>, token: string) =>
  req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl) || !isPlatformBrowser(inject(PLATFORM_ID))) {
    return next(req);
  }

  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (!token) return next(req);

  const injector = inject(Injector);

  return next(withToken(req, token)).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }

      const auth = injector.get(AuthService);

      if (auth.isAuthUrl(req.url) || !localStorage.getItem(REFRESH_TOKEN_KEY)) {
        auth.logout(null);
        return throwError(() => error);
      }

      return auth.refreshAccessToken().pipe(
        switchMap((newToken) => next(withToken(req, newToken))),
        catchError(() => {
          auth.logout(null);
          return throwError(() => error);
        }),
      );
    }),
  );
};
