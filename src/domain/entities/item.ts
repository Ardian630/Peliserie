import { ValidationError } from '../errors';
import { MediaType } from '../value-objects/media-type';
import { createProgress, Progress } from '../value-objects/progress';
import { createRating, Rating } from '../value-objects/rating';
import { SpaceId } from '../value-objects/space-id';
import { WatchStatus } from '../value-objects/watch-status';
import { normalizeProfileName } from './profile';

export type ItemSource = 'tmdb' | 'manual';

export interface Item {
  readonly id: string;
  readonly spaceId: SpaceId;
  readonly source: ItemSource;
  readonly tmdbId: number | null;
  readonly type: MediaType;
  readonly title: string;
  readonly year: number | null;
  readonly posterUrl: string | null;
  readonly overview: string | null;
  readonly status: WatchStatus;
  readonly progress: Progress | null;
  readonly ratings: Readonly<Record<string, Rating>>;
  readonly notes: string | null;
  readonly addedAt: Date;
  readonly updatedAt: Date;
}

export interface CreateItemInput {
  readonly id: string;
  readonly spaceId: SpaceId;
  readonly source: ItemSource;
  readonly tmdbId?: number | null;
  readonly type: MediaType;
  readonly title: string;
  readonly year?: number | null;
  readonly posterUrl?: string | null;
  readonly overview?: string | null;
  readonly status?: WatchStatus;
  readonly progress?: Progress | null;
  readonly ratings?: Readonly<Record<string, number>>;
  readonly notes?: string | null;
  readonly addedAt: Date;
  readonly updatedAt?: Date;
}

export interface EditItemInput {
  readonly type?: MediaType;
  readonly title?: string;
  readonly year?: number | null;
  readonly posterUrl?: string | null;
  readonly overview?: string | null;
  readonly notes?: string | null;
}

const MIN_YEAR = 1888;
const MAX_TITLE_LENGTH = 200;

function validateTitle(title: string): string {
  const trimmed = title.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_TITLE_LENGTH) {
    throw new ValidationError(`Title must be between 1 and ${MAX_TITLE_LENGTH} characters.`);
  }
  return trimmed;
}

function validateYear(year: number | null | undefined, referenceDate: Date): number | null {
  if (year === null || year === undefined) {
    return null;
  }
  const maxYear = referenceDate.getUTCFullYear() + 5;
  if (!Number.isInteger(year) || year < MIN_YEAR || year > maxYear) {
    throw new ValidationError(`Year must be between ${MIN_YEAR} and ${maxYear}.`);
  }
  return year;
}

function validatePosterUrl(url: string | null | undefined): string | null {
  if (url === null || url === undefined) {
    return null;
  }
  const trimmed = url.trim();
  if (trimmed.length === 0) {
    return null;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ValidationError('Poster URL must be a valid URL.');
  }
  if (parsed.protocol !== 'https:') {
    throw new ValidationError('Poster URL must use https.');
  }
  return trimmed;
}

function validateOptionalText(text: string | null | undefined): string | null {
  if (text === null || text === undefined) {
    return null;
  }
  const trimmed = text.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function validateProgress(type: MediaType, progress: Progress | null | undefined): Progress | null {
  if (!progress) {
    return null;
  }
  if (type !== 'tv') {
    throw new ValidationError('Progress is only allowed for TV series.');
  }
  return createProgress(progress.season, progress.episode);
}

function validateRatings(
  ratings: Readonly<Record<string, number>> | undefined,
): Readonly<Record<string, Rating>> {
  if (!ratings) {
    return {};
  }
  const result: Record<string, Rating> = {};
  for (const [key, value] of Object.entries(ratings)) {
    const normalizedKey = normalizeProfileName(key);
    if (normalizedKey.length === 0) {
      throw new ValidationError('Rating profile name cannot be empty.');
    }
    result[normalizedKey] = createRating(value);
  }
  return result;
}

export function createItem(input: CreateItemInput): Item {
  if (input.id.trim().length === 0) {
    throw new ValidationError('Item id cannot be empty.');
  }
  const tmdbId = input.tmdbId ?? null;
  if (tmdbId !== null && (!Number.isInteger(tmdbId) || tmdbId <= 0)) {
    throw new ValidationError('tmdbId must be a positive integer.');
  }

  return {
    id: input.id,
    spaceId: input.spaceId,
    source: input.source,
    tmdbId,
    type: input.type,
    title: validateTitle(input.title),
    year: validateYear(input.year, input.addedAt),
    posterUrl: validatePosterUrl(input.posterUrl),
    overview: validateOptionalText(input.overview),
    status: input.status ?? 'pending',
    progress: validateProgress(input.type, input.progress),
    ratings: validateRatings(input.ratings),
    notes: validateOptionalText(input.notes),
    addedAt: input.addedAt,
    updatedAt: input.updatedAt ?? input.addedAt,
  };
}

export function moveItemStatus(item: Item, status: WatchStatus, now: Date): Item {
  return {
    ...item,
    status,
    updatedAt: now,
  };
}

export function setItemProgress(item: Item, progress: Progress | null, now: Date): Item {
  return {
    ...item,
    progress: validateProgress(item.type, progress),
    updatedAt: now,
  };
}

export function rateItem(item: Item, profileName: string, rating: Rating | null, now: Date): Item {
  const normalizedName = normalizeProfileName(profileName);
  if (normalizedName.length === 0) {
    throw new ValidationError('Profile name cannot be empty.');
  }
  const nextRatings: Record<string, Rating> = { ...item.ratings };
  if (rating === null) {
    delete nextRatings[normalizedName];
  } else {
    nextRatings[normalizedName] = createRating(rating);
  }
  return {
    ...item,
    ratings: nextRatings,
    updatedAt: now,
  };
}

export function editItem(item: Item, changes: EditItemInput, now: Date): Item {
  const nextType = changes.type ?? item.type;
  const nextProgress = nextType === 'movie' ? null : item.progress;

  return {
    ...item,
    type: nextType,
    title: changes.title !== undefined ? validateTitle(changes.title) : item.title,
    year: changes.year !== undefined ? validateYear(changes.year, now) : item.year,
    posterUrl:
      changes.posterUrl !== undefined ? validatePosterUrl(changes.posterUrl) : item.posterUrl,
    overview:
      changes.overview !== undefined ? validateOptionalText(changes.overview) : item.overview,
    notes: changes.notes !== undefined ? validateOptionalText(changes.notes) : item.notes,
    progress: nextProgress,
    updatedAt: now,
  };
}
