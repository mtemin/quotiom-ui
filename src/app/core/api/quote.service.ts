import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { CrudService } from './crud.service';
import {
  BaseResponse,
  CreateQuoteRequest,
  QuoteDto,
  QuoteLikeDto,
  QuoteStatus,
  UpdateQuoteRequest,
} from './api.models';

const HIDDEN_STATUSES = new Set([QuoteStatus.Rejected, QuoteStatus.Deleted]);

export const isListedQuote = (quote: QuoteDto): boolean => !HIDDEN_STATUSES.has(quote.status);

@Injectable({ providedIn: 'root' })
export class QuoteService extends CrudService<QuoteDto, CreateQuoteRequest, UpdateQuoteRequest> {
  constructor() {
    super('quote');
  }

  getByCategory(categoryId: number): Observable<QuoteDto[]> {
    return this.getList(`${this.baseUrl}/category/${categoryId}`);
  }

  getByAuthor(personId: number): Observable<QuoteDto[]> {
    return this.getList(`${this.baseUrl}/author/${personId}`);
  }

  getBySource(sourceId: number): Observable<QuoteDto[]> {
    return this.getList(`${this.baseUrl}/source/${sourceId}`);
  }

  toggleLike(quoteId: number): Observable<QuoteLikeDto[]> {
    return this.http
      .post<BaseResponse<QuoteLikeDto[]>>(`${this.baseUrl}/${quoteId}/like`, null)
      .pipe(map((res) => res.data ?? []));
  }

  private getList(url: string): Observable<QuoteDto[]> {
    return this.http.get<BaseResponse<QuoteDto[]>>(url).pipe(map((res) => res.data ?? []));
  }
}
