import { QuoteSourceType } from './api.models';

export interface SourceTypeInfo {
  type: QuoteSourceType;
  slug: string;
  label: string;
}

export const SOURCE_TYPES: SourceTypeInfo[] = [
  { type: QuoteSourceType.Books, slug: 'books', label: 'Books' },
  { type: QuoteSourceType.Movies, slug: 'movies', label: 'Movies' },
  { type: QuoteSourceType.Anime, slug: 'anime', label: 'Anime' },
  { type: QuoteSourceType.Music, slug: 'music', label: 'Music' },
  { type: QuoteSourceType.Proverbs, slug: 'proverbs', label: 'Proverbs' },
  { type: QuoteSourceType.Idioms, slug: 'idioms', label: 'Idioms' },
];

export const sourceTypeBySlug = (slug: string | null): SourceTypeInfo | undefined =>
  SOURCE_TYPES.find((t) => t.slug === slug);

export const sourceTypeOf = (type: QuoteSourceType): SourceTypeInfo | undefined =>
  SOURCE_TYPES.find((t) => t.type === type);
