
export interface BaseResponse<T = never> {
  data?: T | null;
  errorMessage?: string[] | null;
}

/** Common/BaseEntity<T> */
export interface BaseEntity<TId = number> {
  id: TId;
  createdAt: string;
  updatedAt?: string | null;
}

// ---- Categories ------------------------------------------------------------

export interface CategoryDto extends BaseEntity {
  name: string;
  description?: string | null;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string | null;
}

export type UpdateCategoryRequest = CreateCategoryRequest;

// ---- Quotes ----------------------------------------------------------------

export enum QuoteStatus {
  Pending = 0,
  Approved = 1,
  Rejected = 2,
  Deleted = 99,
}

export interface QuoteCategoryDto {
  quoteId: number;
  categoryId: number;
}

export interface QuoteLikeDto {
  quoteId: number;
  userId: number;
  createdAt: string;
}

export interface QuoteDto extends BaseEntity {
  text: string;
  description?: string | null;
  languageCode?: string | null;
  createdByUserId: number;
  authorId?: number | null;
  authorName?: string | null;
  sourceId?: number | null;
  sourceName?: string | null;
  status: QuoteStatus;
  quoteGroupId?: number | null;
  quoteCategoryIds: QuoteCategoryDto[];
  likes: QuoteLikeDto[];
}

export interface CreateQuoteRequest {
  text: string;
  description?: string | null;
  languageCode: string;
  authorId?: number | null;
  authorName?: string | null;
  sourceId?: number | null;
  quoteGroupId?: number | null;
  categoryIds?: number[] | null;
}

export type UpdateQuoteRequest = Omit<CreateQuoteRequest, 'authorName'>;

export interface PersonDto {
  id: number;
  name: string;
  aliases: string[];
  title?: string | null;
  description?: string | null;
}

export enum QuoteSourceType {
  Movies = 1,
  Books = 2,
  Anime = 3,
  Music = 4,
  Idioms = 5,
  Proverbs = 6,
  Cartoons = 7,
  CopyPasta = 8,
  BumperStickers = 9,
}

export interface QuoteSourceDto {
  id: number;
  name: string;
  year?: number | null;
  sourceType: QuoteSourceType;
}
