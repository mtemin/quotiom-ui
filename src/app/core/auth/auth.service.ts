import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, afterNextRender, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Observable, finalize, map, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseResponse } from '../api/api.models';
import {
  ACCESS_TOKEN_KEY,
  LoginRequest,
  LoginResponse,
  REFRESH_TOKEN_KEY,
  RegisterRequest,
  RefreshTokenResponse,
  UserResponse,
} from './auth.models';

const CURRENT_USER_KEY = 'currentUser';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly baseUrl = `${environment.apiUrl}/authentication`;

  private readonly _currentUser = signal<UserResponse | null>(null);
  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this._currentUser() !== null);

  private refreshInFlight: Observable<string> | null = null;

  constructor() {
    if (this.isBrowser) {
      afterNextRender(() => this._currentUser.set(this.readStoredUser()));
    }
  }

  isAuthUrl(url: string): boolean {
    return url.startsWith(`${this.baseUrl}/`);
  }

  login(request: LoginRequest): Observable<UserResponse> {
    return this.http.post<BaseResponse<LoginResponse>>(`${this.baseUrl}/login`, request).pipe(
      map((res) => {
        if (!res.data) throw new Error(res.errorMessage?.join(', ') || 'Login failed');
        return res.data;
      }),
      tap(({ accessToken, refreshToken, user }) => {
        this.storeTokens(accessToken, refreshToken);
        this.storeUser(user);
      }),
      map(({ user }) => user),
    );
  }

  register(request: RegisterRequest): Observable<UserResponse> {
    return this.http
      .post<BaseResponse<number>>(`${this.baseUrl}/register`, request)
      .pipe(switchMap(() => this.login({ username: request.username, password: request.password })));
  }

  refreshAccessToken(): Observable<string> {
    if (this.refreshInFlight) return this.refreshInFlight;

    const refreshToken = this.isBrowser ? localStorage.getItem(REFRESH_TOKEN_KEY) : null;
    if (!refreshToken) return throwError(() => new Error('No refresh token'));

    this.refreshInFlight = this.http
      .post<BaseResponse<RefreshTokenResponse>>(`${this.baseUrl}/refreshToken`, { refreshToken })
      .pipe(
        map((res) => {
          if (!res.data) throw new Error(res.errorMessage?.join(', ') || 'Refresh failed');
          this.storeTokens(res.data.accessToken, res.data.refreshToken);
          return res.data.accessToken;
        }),
        finalize(() => (this.refreshInFlight = null)),
        shareReplay(1),
      );

    return this.refreshInFlight;
  }

  logout(redirectTo: string | null = '/'): void {
    if (this.isBrowser) {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(CURRENT_USER_KEY);
    }
    this._currentUser.set(null);
    if (redirectTo !== null) this.router.navigateByUrl(redirectTo);
  }

  hasToken(): boolean {
    return this.isBrowser && !!localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  private storeTokens(accessToken: string, refreshToken: string): void {
    if (!this.isBrowser) return;
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  private storeUser(user: UserResponse): void {
    if (this.isBrowser) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    this._currentUser.set(user);
  }

  private readStoredUser(): UserResponse | null {
    if (!localStorage.getItem(ACCESS_TOKEN_KEY)) return null;
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      return raw ? (JSON.parse(raw) as UserResponse) : null;
    } catch {
      return null;
    }
  }
}
