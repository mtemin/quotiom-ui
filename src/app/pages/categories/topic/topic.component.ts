import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, map, switchMap } from 'rxjs';
import { NavbarComponent } from '../../../components/navbar/navbar.component';
import { QuoteComponent } from '../../../components/quote/quote.component';
import {
  CategoryDto,
  CategoryService,
  LOADING,
  LoadState,
  QuoteDto,
  QuoteService,
  isListedQuote,
  toLoadState,
} from '../../../core/api';

interface TopicPage {
  topic: CategoryDto;
  quotes: QuoteDto[];
}

@Component({
  selector: 'app-topic',
  standalone: true,
  imports: [NavbarComponent, RouterLink, QuoteComponent],
  templateUrl: './topic.component.html',
  styleUrl: '../../browse.scss',
})
export class TopicComponent {
  private readonly categoryService = inject(CategoryService);
  private readonly quoteService = inject(QuoteService);

  protected readonly state = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => Number(params.get('id'))),
      switchMap((id) =>
        toLoadState(
          forkJoin({
            topic: this.categoryService.getById(id),
            quotes: this.quoteService
              .getByCategory(id)
              .pipe(map((quotes) => quotes.filter(isListedQuote))),
          }),
        ),
      ),
    ),
    { initialValue: LOADING as LoadState<TopicPage> },
  );
}
