import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { LOADING, LoadState, PersonDto, PersonService, toLoadState } from '../../core/api';

export const splitTitles = (title?: string | null): string[] =>
  (title ?? '')
    .split(',')
    .map((t) => t.trim().toLocaleLowerCase('tr'))
    .filter(Boolean);

@Component({
  selector: 'app-people-list',
  standalone: true,
  imports: [NavbarComponent, RouterLink],
  templateUrl: './people-list.component.html',
  styleUrl: '../browse.scss',
})
export class PeopleListComponent {
  private readonly personService = inject(PersonService);

  protected readonly searchTerm = signal(
    inject(ActivatedRoute).snapshot.queryParamMap.get('q') ?? '',
  );
  protected readonly selectedTitle = signal<string | null>(null);

  protected readonly state = toSignal(toLoadState(this.personService.getAllWithQuotes()), {
    initialValue: LOADING as LoadState<PersonDto[]>,
  });

  protected readonly titles = computed(() => {
    const s = this.state();
    if (s.status !== 'loaded') return [];
    return [...new Set(s.data.flatMap((p) => splitTitles(p.title)))].sort((a, b) =>
      a.localeCompare(b, 'tr'),
    );
  });

  protected readonly visiblePeople = computed(() => {
    const s = this.state();
    if (s.status !== 'loaded') return [];

    const term = this.searchTerm().trim().toLocaleLowerCase('tr');
    const title = this.selectedTitle();

    return s.data
      .filter((p) => !title || splitTitles(p.title).includes(title))
      .filter(
        (p) =>
          !term ||
          [p.name, ...(p.aliases ?? [])].some((n) => n.toLocaleLowerCase('tr').includes(term)),
      )
      .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  });
}
