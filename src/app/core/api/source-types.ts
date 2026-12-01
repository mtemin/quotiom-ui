import { QuoteSourceType } from './api.models';

export interface SourceTypeInfo {
  type: QuoteSourceType;
  slug: string;
  label: string;
  description: string;
}

export const SOURCE_TYPES: SourceTypeInfo[] = [
  { type: QuoteSourceType.Books, slug: 'books', label: 'Books', description: 'Passages from books' },
  { type: QuoteSourceType.Movies, slug: 'movies', label: 'Movies', description: 'Excerpts from movies and fictional characters' },
  { type: QuoteSourceType.Anime, slug: 'anime', label: 'Anime', description: 'Quotations by fictional anime characters' },
  { type: QuoteSourceType.Cartoons, slug: 'cartoons', label: 'Cartoons & Animations', description: 'Quotations by fictional cartoon characters' },
  { type: QuoteSourceType.Music, slug: 'music', label: 'Music', description: 'Quotes from songs' },
  { type: QuoteSourceType.Proverbs, slug: 'proverbs', label: 'Proverbs', description: 'Citations by previous generations' },
  { type: QuoteSourceType.Idioms, slug: 'idioms', label: 'Idioms', description: 'Groups of words with a non-literal meaning' },
  { type: QuoteSourceType.CopyPasta, slug: 'copy-pasta', label: 'Copy Pasta', description: 'Funny internet comments and scripts' },
  { type: QuoteSourceType.BumperStickers, slug: 'bumper-stickers', label: 'Bumper Sticker Slogans', description: 'Notable sentences from vehicle stickers' },
];

export const sourceTypeBySlug = (slug: string | null): SourceTypeInfo | undefined =>
  SOURCE_TYPES.find((t) => t.slug === slug);

export const sourceTypeOf = (type: QuoteSourceType): SourceTypeInfo | undefined =>
  SOURCE_TYPES.find((t) => t.type === type);
