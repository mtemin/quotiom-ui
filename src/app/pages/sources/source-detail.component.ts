import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, map, switchMap } from 'rxjs';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { QuoteComponent } from '../../components/quote/quote.component';
import {
  LOADING,
  LoadState,
  QuoteDto,
  QuoteService,
  QuoteSourceDto,
  QuoteSourceService,
  isListedQuote,
  sourceTypeBySlug,
  sourceTypeOf,
  toLoadState,
} from '../../core/api';

interface SourcePage {
  source: QuoteSourceDto;
  quotes: QuoteDto[];
}

@Component({
  selector: 'app-source-detail',
  standalone: true,
  imports: [NavbarComponent, RouterLink, QuoteComponent],
  templateUrl: './source-detail.component.html',
  styleUrl: '../browse.scss',
})
export class SourceDetailComponent {
  private readonly quoteService = inject(QuoteService);
  private readonly sourceService = inject(QuoteSourceService);
  private readonly route = inject(ActivatedRoute);

  protected readonly routeType = toSignal(
    this.route.paramMap.pipe(map((params) => sourceTypeBySlug(params.get('type')))),
  );

  protected readonly state = toSignal(
    this.route.paramMap.pipe(
      map((params) => Number(params.get('id'))),
      switchMap((id) => toLoadState(this.load(id))),
    ),
    { initialValue: LOADING as LoadState<SourcePage> },
  );

  protected readonly sourceType = computed(() => {
    const s = this.state();
    return (s.status === 'loaded' && sourceTypeOf(s.data.source.sourceType)) || this.routeType();
  });

  protected readonly people = computed(() => {
    const s = this.state();
    if (s.status !== 'loaded') return [];

    const people = new Map<number, string>();
    for (const quote of s.data.quotes) {
      if (quote.authorId != null && quote.authorName) people.set(quote.authorId, quote.authorName);
    }
    return [...people].map(([id, name]) => ({ id, name }));
  });

  private load(id: number) {
    return forkJoin({
      source: this.sourceService.getById(id),
      quotes: this.quoteService.getBySource(id).pipe(map((quotes) => quotes.filter(isListedQuote))),
    });
  }
}
