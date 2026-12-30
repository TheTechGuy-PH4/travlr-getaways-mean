import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router, CanActivateFn } from '@angular/router';
import { firstValueFrom, catchError, throwError } from 'rxjs';

export interface Trip { code: string; name: string; length: string; start: string; resort: string; perPerson: string; image: string; description: string; }
export interface User { id: string; name: string; email: string; role: 'admin' | 'traveler'; }
interface Session { token: string; user: User; }
export function message(error: unknown): string {
  if (error instanceof HttpErrorResponse) return error.error?.error?.message || (error.status === 0 ? 'Cannot reach the API. Check the local server.' : 'The request could not be completed.');
  return 'The request could not be completed.';
}
@Injectable({ providedIn: 'root' })
export class Authentication {
  private readonly http = inject(HttpClient);
  private bearer = '';
  readonly user = signal<User | null>(null);
  token(): string { return this.bearer; }
  async signIn(email: string, password: string): Promise<User> {
    const result = await firstValueFrom(this.http.post<Session>('/api/login', { email, password }));
    this.bearer = result.token; this.user.set(result.user);
    return result.user;
  }
  logout(): void { this.bearer = ''; this.user.set(null); }
}
export const bearerInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(Authentication), router = inject(Router);
  const authorized = request.url.startsWith('/api/') && auth.token()
    ? request.clone({ setHeaders: { Authorization: `Bearer ${auth.token()}` } }) : request;
  return next(authorized).pipe(catchError((error: HttpErrorResponse) => {
    if (error.status === 401 && !request.url.endsWith('/login')) { auth.logout(); void router.navigateByUrl('/login'); }
    return throwError(() => error);
  }));
};
export const adminGuard: CanActivateFn = () => {
  const auth = inject(Authentication), router = inject(Router);
  return auth.user()?.role === 'admin' || router.parseUrl('/login');
};
@Injectable({ providedIn: 'root' })
export class Trips {
  private readonly http = inject(HttpClient);
  list(): Promise<Trip[]> { return firstValueFrom(this.http.get<Trip[]>('/api/trips')); }
  get(code: string): Promise<Trip> { return firstValueFrom(this.http.get<Trip>(`/api/trips/${encodeURIComponent(code)}`)); }
  images(): Promise<string[]> { return firstValueFrom(this.http.get<string[]>('/api/images')); }
  create(trip: Trip): Promise<Trip> { return firstValueFrom(this.http.post<Trip>('/api/trips', trip)); }
  update(code: string, trip: Trip): Promise<Trip> { return firstValueFrom(this.http.put<Trip>(`/api/trips/${encodeURIComponent(code)}`, trip)); }
  remove(code: string): Promise<void> { return firstValueFrom(this.http.delete<void>(`/api/trips/${encodeURIComponent(code)}`)); }
}
