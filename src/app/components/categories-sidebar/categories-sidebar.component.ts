import { Component, ViewEncapsulation, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AccordionModule } from '@openng/optimus-ui/accordion';
import { Observable, catchError, of } from 'rxjs';
import {
  CategoryService,
  PersonService,
  QuoteSourceService,
  QuoteSourceType,
} from '../../core/api';

const orEmpty = <T>(source: Observable<T[]>) => source.pipe(catchError(() => of<T[]>([])));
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
  protected readonly topics = toSignal(orEmpty(inject(CategoryService).getAll()), { initialValue: [] });
  protected readonly people = toSignal(orEmpty(inject(PersonService).getAll()), { initialValue: [] });
  private readonly sources = toSignal(orEmpty(inject(QuoteSourceService).getAll()), {
    initialValue: [],
  });

  protected readonly sortedTopics = computed(() => [...this.topics()].sort(byName));
  protected readonly sortedPeople = computed(() => [...this.people()].sort(byName));
  protected readonly books = computed(() =>
    this.sources().filter((s) => s.sourceType === QuoteSourceType.Books).sort(byName),
  );
  protected readonly movies = computed(() =>
    this.sources().filter((s) => s.sourceType === QuoteSourceType.Movies).sort(byName),
  );
}
