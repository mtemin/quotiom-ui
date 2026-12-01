import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  CategoryDto,
  CategoryService,
  LOADING,
  LoadState,
  SOURCE_TYPES,
  toLoadState,
} from '../../core/api';

interface BrowseCard {
  label: string;
  description: string;
  link: string[];
}

const CARDS: BrowseCard[] = [
  { label: 'People', description: 'Authors, leaders, celebrities', link: ['/people'] },
  ...SOURCE_TYPES.map((t) => ({ label: t.label, description: t.description, link: ['/sources', t.slug] })),
];

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [NavbarComponent, RouterLink],
  templateUrl: './categories.component.html',
  styleUrls: ['../browse.scss', './categories.component.scss'],
})
export class CategoriesComponent {
  protected readonly cards = CARDS;

  protected readonly topics = toSignal(
    toLoadState(
      inject(CategoryService)
        .getAll()
        .pipe(map((topics) => [...topics].sort((a, b) => a.name.localeCompare(b.name, 'tr')))),
    ),
    { initialValue: LOADING as LoadState<CategoryDto[]> },
  );
}
