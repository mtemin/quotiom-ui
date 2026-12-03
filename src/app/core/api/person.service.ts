import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import { CrudService } from './crud.service';
import { PersonDto } from './api.models';
import { QuoteService, isListedQuote } from './quote.service';

@Injectable({ providedIn: 'root' })
export class PersonService extends CrudService<PersonDto, Omit<PersonDto, 'id'>> {
  private readonly quoteService = inject(QuoteService);

  constructor() {
    super('people');
  }

  getAllWithQuotes(): Observable<PersonDto[]> {
    return forkJoin({
      people: this.getAll(),
      quotes: this.quoteService.getAll().pipe(catchError(() => of(null))),
    }).pipe(
      map(({ people, quotes }) => {
        const quoted = quotes && new Set(quotes.filter(isListedQuote).map((q) => q.authorId));
        return people.filter((p) => !quoted || quoted.has(p.id));
      }),
    );
  }
}
