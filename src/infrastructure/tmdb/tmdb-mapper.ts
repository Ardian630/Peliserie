import { z } from 'zod';
import { CatalogItem } from '../../application/dto';

const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w342';

const tmdbMultiResultSchema = z.object({
  id: z.number().int().positive(),
  media_type: z.string(),
  title: z.string().optional(),
  name: z.string().optional(),
  release_date: z.string().optional().nullable(),
  first_air_date: z.string().optional().nullable(),
  poster_path: z.string().optional().nullable(),
  overview: z.string().optional().nullable(),
});

const tmdbSearchResponseSchema = z.object({
  results: z.array(tmdbMultiResultSchema),
});

function parseYear(dateStr: string | null | undefined): number | null {
  if (!dateStr || dateStr.length < 4) {
    return null;
  }
  const year = Number.parseInt(dateStr.slice(0, 4), 10);
  return Number.isInteger(year) ? year : null;
}

export function mapTmdbSearchResponse(raw: unknown): readonly CatalogItem[] {
  const parsed = tmdbSearchResponseSchema.parse(raw);
  const items: CatalogItem[] = [];

  for (const entry of parsed.results) {
    if (entry.media_type !== 'movie' && entry.media_type !== 'tv') {
      continue;
    }

    const title = (entry.media_type === 'movie' ? entry.title : entry.name)?.trim();
    if (!title) {
      continue;
    }

    const dateStr = entry.media_type === 'movie' ? entry.release_date : entry.first_air_date;
    const posterUrl = entry.poster_path ? `${TMDB_POSTER_BASE}${entry.poster_path}` : null;
    const overview = entry.overview?.trim() || null;

    items.push({
      tmdbId: entry.id,
      type: entry.media_type,
      title,
      year: parseYear(dateStr),
      posterUrl,
      overview,
    });
  }

  return items;
}
