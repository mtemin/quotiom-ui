import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import {
  CategoryService,
  PersonDto,
  PersonService,
  QuoteService,
  QuoteSourceService,
  SOURCE_TYPES,
  getApiErrorMessages,
  orEmpty,
} from '../../core/api';

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, 'tr');

const MIN_AUTHOR_QUERY = 3;
const MAX_AUTHOR_MATCHES = 6;

// drops case and accents so "ismet ozel" finds "İsmet Özel". ı has no accent to drop, so it is replaced by hand.
const searchable = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/\s+/g, ' ')
    .trim();

@Component({
  selector: 'app-add-quote',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, NavbarComponent],
  templateUrl: './add-quote.component.html',
  styleUrl: './add-quote.component.scss',
})
export class AddQuoteComponent {
  private readonly quoteService = inject(QuoteService);
  private readonly fb = inject(NonNullableFormBuilder);

  private readonly categories = toSignal(orEmpty(inject(CategoryService).getAll()), {
    initialValue: [],
  });
  private readonly people = toSignal(orEmpty(inject(PersonService).getAll()), { initialValue: [] });
  private readonly sources = toSignal(orEmpty(inject(QuoteSourceService).getAll()), {
    initialValue: [],
  });

  protected readonly topics = computed(() => [...this.categories()].sort(byName));
  protected readonly sourceGroups = computed(() =>
    SOURCE_TYPES.map(({ type, label }) => ({
      label,
      sources: this.sources()
        .filter((s) => s.sourceType === type)
        .sort(byName),
    })).filter((group) => group.sources.length),
  );

  protected readonly languages = [
    { code: 'tr', name: 'Turkish' },
    { code: 'en', name: 'English' },
    { code: 'ar', name: 'Arabic' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'la', name: 'Latin' },
    { code: 'fa', name: 'Persian' },
    { code: 'ru', name: 'Russian' },
    { code: 'es', name: 'Spanish' },
  ];

  protected readonly form = this.fb.group({
    text: ['', [Validators.required, Validators.pattern(/\S/)]],
    languageCode: ['', Validators.required],
    authorId: this.fb.control<number | null>(null),
    authorName: [''],
    sourceId: this.fb.control<number | null>(null),
    categoryIds: this.fb.control<number[]>([]),
    description: [''],
  });

  private readonly authorQuery = signal('');
  protected readonly activeAuthor = signal(-1);
  protected readonly authorMatches = computed(() => {
    const query = searchable(this.authorQuery());
    if (query.length < MIN_AUTHOR_QUERY) return [];

    return this.people()
      .filter((p) => [p.name, ...p.aliases].some((name) => searchable(name).includes(query)))
      .sort(byName)
      .slice(0, MAX_AUTHOR_MATCHES);
  });

  protected readonly submitting = signal(false);
  protected readonly submitted = signal(false);
  protected readonly loggedOut = signal(false);
  protected readonly errors = signal<string[]>([]);

  protected showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  protected toggleTopic(id: number): void {
    const control = this.form.controls.categoryIds;
    control.setValue(
      control.value.includes(id) ? control.value.filter((x) => x !== id) : [...control.value, id],
    );
  }

  protected searchAuthors(query: string): void {
    this.form.controls.authorId.setValue(null);
    this.authorQuery.set(query);
    this.activeAuthor.set(-1);
  }

  protected pickAuthor(author: PersonDto): void {
    this.form.patchValue({ authorId: author.id, authorName: author.name });
    this.closeAuthors();
  }

  protected closeAuthors(): void {
    this.authorQuery.set('');
    this.activeAuthor.set(-1);
  }

  protected onAuthorKeydown(event: KeyboardEvent): void {
    const matches = this.authorMatches();
    if (!matches.length) return;

    const active = this.activeAuthor();
    if (event.key === 'ArrowDown') {
      this.activeAuthor.set((active + 1) % matches.length);
    } else if (event.key === 'ArrowUp') {
      this.activeAuthor.set(active <= 0 ? matches.length - 1 : active - 1);
    } else if (event.key === 'Enter' && active >= 0) {
      this.pickAuthor(matches[active]);
    } else if (event.key === 'Escape') {
      this.closeAuthors();
    } else {
      return;
    }
    event.preventDefault();
  }

  protected addAnother(): void {
    this.form.reset();
    this.submitted.set(false);
  }

  protected submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.loggedOut.set(false);
    this.errors.set([]);

    const { text, description, authorName, ...rest } = this.form.getRawValue();

    this.quoteService
      .create({
        ...rest,
        text: text.trim(),
        description: description.trim() || null,
        authorName: rest.authorId === null ? authorName.trim() || null : null,
      })
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => this.submitted.set(true),
        error: (err) =>
          err instanceof HttpErrorResponse && err.status === 401
            ? this.loggedOut.set(true)
            : this.errors.set(getApiErrorMessages(err)),
      });
  }
}
