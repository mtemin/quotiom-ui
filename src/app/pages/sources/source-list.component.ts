import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  LOADING,
  LoadState,
  QuoteSourceDto,
  QuoteSourceService,
  SOURCE_TYPES,
  sourceTypeBySlug,
  toLoadState,
} from '../../core/api';

type SortBy = 'name' | 'newest' | 'oldest';

@Component({
  selector: 'app-source-list',
  standalone: true,
  imports: [NavbarComponent, RouterLink, RouterLinkActive],
  templateUrl: './source-list.component.html',
  styleUrl: '../browse.scss',
})
export class SourceListComponent {
  private readonly sourceService = inject(QuoteSourceService);

  protected readonly sourceTypes = SOURCE_TYPES;
  protected readonly searchTerm = signal('');
  protected readonly sortBy = signal<SortBy>('name');

  protected readonly sourceType = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => sourceTypeBySlug(params.get('type')))),
  );

  protected readonly state = toSignal(toLoadState(this.sourceService.getAll()), {
    initialValue: LOADING as LoadState<QuoteSourceDto[]>,
  });

  protected readonly visibleSources = computed(() => {
    const s = this.state();
    const type = this.sourceType();
    if (s.status !== 'loaded' || !type) return [];

    const term = this.searchTerm().trim().toLocaleLowerCase('tr');
    const sources = s.data.filter(
      (source) =>
        source.sourceType === type.type &&
        (!term || source.name.toLocaleLowerCase('tr').includes(term)),
    );

    const byName = (a: QuoteSourceDto, b: QuoteSourceDto) => a.name.localeCompare(b.name, 'tr');
    const byYear = (a: QuoteSourceDto, b: QuoteSourceDto) =>
      (a.year ?? Number.MAX_SAFE_INTEGER) - (b.year ?? Number.MAX_SAFE_INTEGER) || byName(a, b);

    switch (this.sortBy()) {
      case 'oldest':
        return sources.sort(byYear);
      case 'newest':
        return sources.sort((a, b) => (b.year ?? -1) - (a.year ?? -1) || byName(a, b));
      default:
        return sources.sort(byName);
    }
  });
}
