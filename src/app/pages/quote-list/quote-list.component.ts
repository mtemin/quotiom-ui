import { Component, ViewEncapsulation, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { FilteringBarComponent } from '../../components/filtering-bar/filtering-bar';
import { CategoriesSidebarComponent } from '../../components/categories-sidebar/categories-sidebar.component';
import { matchesFilter, readQuoteFilter } from '../../components/categories-sidebar/quote-filter';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { QuoteComponent } from '../../components/quote/quote.component';
import { QuoteDto, QuoteService, getApiErrorMessages, isListedQuote } from '../../core/api';

type QuoteListState =
  | { status: 'loading' }
  | { status: 'error'; messages: string[] }
  | { status: 'loaded'; quotes: QuoteDto[] };

type SortBy = 'mostLiked' | 'recentlyAdded';

@Component({
  selector: 'app-quote-list',
  standalone: true,
  imports: [
    NavbarComponent,
    RouterLink,
    FilteringBarComponent,
    CategoriesSidebarComponent,
    QuoteComponent,
  ],
  templateUrl: './quote-list.component.html',
  styleUrl: './quote-list.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class QuoteListComponent {
  private readonly quoteService = inject(QuoteService);

  protected readonly sortBy = signal<SortBy>('recentlyAdded');
  protected readonly searchTerm = signal('');

  protected readonly filter = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map(readQuoteFilter)),
    { requireSync: true },
  );

  protected readonly state = toSignal(
    this.quoteService.getAll().pipe(
      map((quotes): QuoteListState => ({
        status: 'loaded',
        quotes: quotes.filter(isListedQuote),
      })),
      catchError((err) => of<QuoteListState>({ status: 'error', messages: getApiErrorMessages(err) })),
      startWith<QuoteListState>({ status: 'loading' }),
    ),
    { initialValue: { status: 'loading' } as QuoteListState },
  );

  protected readonly visibleQuotes = computed(() => {
    const state = this.state();
    if (state.status !== 'loaded') return [];

    const term = this.searchTerm().trim().toLocaleLowerCase();
    const filter = this.filter();
    const sorted = state.quotes.filter((q) =>
      (!filter || matchesFilter(q, filter)) &&
      (!term ||
        q.text.toLocaleLowerCase().includes(term) ||
        (q.description?.toLocaleLowerCase().includes(term) ?? false)));

    if (this.sortBy() === 'mostLiked') {
      sorted.sort((a, b) => b.likes.length - a.likes.length);
    } else {
      sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }
    return sorted;
  });
}
