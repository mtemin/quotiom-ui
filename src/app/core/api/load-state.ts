import { Observable, catchError, map, of, startWith } from 'rxjs';
import { getApiErrorMessages } from './crud.service';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'error'; messages: string[] }
  | { status: 'loaded'; data: T };

export const LOADING: LoadState<never> = { status: 'loading' };

export function toLoadState<T>(source: Observable<T>): Observable<LoadState<T>> {
  return source.pipe(
    map((data): LoadState<T> => ({ status: 'loaded', data })),
    catchError((err) => of<LoadState<T>>({ status: 'error', messages: getApiErrorMessages(err) })),
    startWith<LoadState<T>>(LOADING),
  );
}
