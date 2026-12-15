import { describe, expect, it } from 'vitest';
import { createItem } from '../../domain/entities/item';
import { createSpaceId } from '../../domain/value-objects/space-id';
import { toDomainItem, toSupabaseRow } from './item-row-mapper';

const spaceId = createSpaceId('space_12345678901234567890');
const now = new Date('2026-01-15T12:00:00.000Z');

describe('item-row-mapper', () => {
  it('maps domain item to supabase row and back', () => {
    const item = createItem({
      id: '00000000-0000-4000-8000-000000000001',
      spaceId,
      source: 'tmdb',
      tmdbId: 550,
      type: 'tv',
      title: 'Severance',
      year: 2022,
      posterUrl: 'https://image.tmdb.org/t/p/w342/sev.jpg',
      overview: 'Office mystery',
      status: 'watching',
      progress: { season: 1, episode: 5 },
      ratings: { Ana: 5 },
      notes: 'Great',
      addedAt: now,
      updatedAt: now,
    });

    const row = toSupabaseRow(item);
    expect(row.season).toBe(1);
    expect(row.episode).toBe(5);
    expect(row.added_at).toBe(now.toISOString());

    const roundTrip = toDomainItem(row);
    expect(roundTrip).toEqual(item);
  });

  it('rejects malformed rows via zod', () => {
    expect(() => toDomainItem({ id: 'not-a-uuid' })).toThrow();
  });
});
