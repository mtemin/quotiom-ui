import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import { CrudService } from './crud.service';
import { CategoryDto, CreateCategoryRequest, UpdateCategoryRequest } from './api.models';
import { QuoteService, isListedQuote } from './quote.service';

@Injectable({ providedIn: 'root' })
export class CategoryService extends CrudService<CategoryDto, CreateCategoryRequest, UpdateCategoryRequest> {
  private readonly quoteService = inject(QuoteService);

  constructor() {
    super('category');
  }

  getAllWithQuotes(): Observable<CategoryDto[]> {
    return forkJoin({
      topics: this.getAll(),
      quotes: this.quoteService.getAll().pipe(catchError(() => of(null))),
    }).pipe(
      map(({ topics, quotes }) => {
        const used = quotes
          ? new Set(quotes.filter(isListedQuote).flatMap((q) => q.quoteCategoryIds.map((c) => c.categoryId)))
          : null;
        return topics
          .filter((t) => !used || used.has(t.id))
          .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
      }),
    );
  }
}
