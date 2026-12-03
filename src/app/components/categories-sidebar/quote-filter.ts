import { ParamMap } from '@angular/router';
import { QuoteDto } from '../../core/api';

export type FilterKind = 'topic' | 'person' | 'book' | 'movie';

export interface QuoteFilter {
  kind: FilterKind;
  id: number;
}

const FILTER_KINDS: FilterKind[] = ['topic', 'person', 'book', 'movie'];

export function readQuoteFilter(params: ParamMap): QuoteFilter | null {
  for (const kind of FILTER_KINDS) {
    const id = Number(params.get(kind));
    if (Number.isInteger(id) && id > 0) return { kind, id };
  }
  return null;
}

export function matchesFilter(quote: QuoteDto, filter: QuoteFilter): boolean {
  switch (filter.kind) {
    case 'topic':
      return quote.quoteCategoryIds.some((c) => c.categoryId === filter.id);
    case 'person':
      return quote.authorId === filter.id;
    case 'book':
      // return quote.quoteCategoryIds.some((c) => c.categoryId == filter.id)
    case 'movie':
      return quote.sourceId === filter.id;
  }
}
