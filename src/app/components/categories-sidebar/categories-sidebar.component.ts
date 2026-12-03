import { Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AccordionModule } from '@openng/optimus-ui/accordion';
import { Observable, catchError, of } from 'rxjs';
import {
  CategoryService,
  PersonService,
  QuoteSourceService,
  QuoteSourceType,
} from '../../core/api';
import { FilterKind, QuoteFilter, readQuoteFilter } from './quote-filter';

const orEmpty = <T>(source: Observable<T[]>) => source.pipe(catchError(() => of<T[]>([])));
interface NamedItem {
  id: number;
  name: string;
}

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'tr');

@Component({
  selector: 'app-categories-sidebar',
  standalone: true,
  imports: [AccordionModule, RouterLink],
  templateUrl: './categories-sidebar.component.html',
  styleUrl: './categories-sidebar.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class CategoriesSidebarComponent {
  readonly filter = input<QuoteFilter | null>(null);

  protected readonly openSection: FilterKind =
    readQuoteFilter(inject(ActivatedRoute).snapshot.queryParamMap)?.kind ?? 'topic';

  private readonly topics = toSignal(orEmpty(inject(CategoryService).getAllWithQuotes()), {
    initialValue: [],
  });
  private readonly people = toSignal(orEmpty(inject(PersonService).getAll()), { initialValue: [] });
  private readonly sources = toSignal(orEmpty(inject(QuoteSourceService).getAll()), {
    initialValue: [],
  });

  protected readonly sections = computed(() => [
    this.section('topic', 'Topics', this.topics()),
    this.section('person', 'People', [...this.people()].sort(byName)),
    this.section('book', 'Books', this.sourcesOf(QuoteSourceType.Books)),
    this.section('movie', 'Movies', this.sourcesOf(QuoteSourceType.Movies)),
  ]);

  private section(kind: FilterKind, label: string, items: NamedItem[]) {
    const filter = this.filter();
    return {
      kind,
      label,
      items: items.map(({ id, name }) => {
        const active = filter?.kind === kind && filter.id === id;
        return { id, name, active, queryParams: active ? {} : { [kind]: id } };
      }),
    };
  }

  private sourcesOf(type: QuoteSourceType) {
    return this.sources()
      .filter((s) => s.sourceType === type)
      .sort(byName);
  }
}
