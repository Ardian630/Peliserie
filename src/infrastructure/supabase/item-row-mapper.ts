import { z } from 'zod';
import { createItem, Item } from '../../domain/entities/item';
import { createSpaceId } from '../../domain/value-objects/space-id';

const itemRowSchema = z.object({
  id: z.string().uuid(),
  space_id: z.string().min(24),
  source: z.enum(['tmdb', 'manual']),
  tmdb_id: z.number().int().nullable(),
  type: z.enum(['movie', 'tv']),
  title: z.string().min(1).max(200),
  year: z.number().int().nullable(),
  poster_url: z.string().nullable(),
  overview: z.string().nullable(),
  status: z.enum(['pending', 'watching', 'watched']),
  season: z.number().int().nullable(),
  episode: z.number().int().nullable(),
  ratings: z.record(z.string(), z.number().int().min(1).max(5)),
  notes: z.string().nullable(),
  added_at: z.string(),
  updated_at: z.string(),
});

export type ItemRow = z.infer<typeof itemRowSchema>;

export function toDomainItem(raw: unknown): Item {
  const row = itemRowSchema.parse(raw);
  const progress =
    row.type === 'tv' && row.season !== null && row.episode !== null
      ? { season: row.season, episode: row.episode }
      : null;

  return createItem({
    id: row.id,
    spaceId: createSpaceId(row.space_id),
    source: row.source,
    tmdbId: row.tmdb_id,
    type: row.type,
    title: row.title,
    year: row.year,
    posterUrl: row.poster_url,
    overview: row.overview,
    status: row.status,
    progress,
    ratings: row.ratings,
    notes: row.notes,
    addedAt: new Date(row.added_at),
    updatedAt: new Date(row.updated_at),
  });
}

export function toSupabaseRow(item: Item): ItemRow {
  return {
    id: item.id,
    space_id: item.spaceId,
    source: item.source,
    tmdb_id: item.tmdbId,
    type: item.type,
    title: item.title,
    year: item.year,
    poster_url: item.posterUrl,
    overview: item.overview,
    status: item.status,
    season: item.progress?.season ?? null,
    episode: item.progress?.episode ?? null,
    ratings: { ...item.ratings },
    notes: item.notes,
    added_at: item.addedAt.toISOString(),
    updated_at: item.updatedAt.toISOString(),
  };
}
