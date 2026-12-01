import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { QuoteComponent } from '../../components/quote/quote.component';
import {
  LOADING,
  LoadState,
  PersonDto,
  PersonService,
  QuoteDto,
  QuoteService,
  QuoteSourceDto,
  QuoteSourceService,
  isListedQuote,
  sourceTypeOf,
  toLoadState,
} from '../../core/api';

interface PersonPage {
  person: PersonDto;
  quotes: QuoteDto[];
  sources: QuoteSourceDto[];
}

@Component({
  selector: 'app-person-detail',
  standalone: true,
  imports: [NavbarComponent, RouterLink, QuoteComponent],
  templateUrl: './person-detail.component.html',
  styleUrl: '../browse.scss',
})
export class PersonDetailComponent {
  private readonly personService = inject(PersonService);
  private readonly quoteService = inject(QuoteService);
  private readonly sourceService = inject(QuoteSourceService);

  protected readonly state = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => Number(params.get('id'))),
      switchMap((id) => toLoadState(this.load(id))),
    ),
    { initialValue: LOADING as LoadState<PersonPage> },
  );

  protected readonly quotedFrom = computed(() => {
    const s = this.state();
    if (s.status !== 'loaded') return [];

    const ids = new Set(s.data.quotes.map((q) => q.sourceId).filter((id) => id != null));
    return s.data.sources
      .filter((source) => ids.has(source.id))
      .map((source) => ({ ...source, slug: sourceTypeOf(source.sourceType)?.slug }))
      .filter((source) => source.slug);
  });

  private load(id: number) {
    return forkJoin({
      person: this.personService.getById(id),
      quotes: this.quoteService.getByAuthor(id).pipe(map((quotes) => quotes.filter(isListedQuote))),
      sources: this.sourceService.getAll().pipe(catchError(() => of<QuoteSourceDto[]>([]))),
    });
  }
}
