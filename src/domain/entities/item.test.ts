import { describe, expect, it } from 'vitest';
import { ValidationError } from '../errors';
import { createSpaceId } from '../value-objects/space-id';
import { createItem, editItem, moveItemStatus, rateItem, setItemProgress } from './item';

const spaceId = createSpaceId('space_12345678901234567890');
const now = new Date('2026-01-15T12:00:00.000Z');
const later = new Date('2026-01-16T12:00:00.000Z');

describe('Item', () => {
  it('creates a valid movie item with defaults', () => {
    const item = createItem({
      id: 'item-1',
      spaceId,
      source: 'tmdb',
      tmdbId: 100,
      type: 'movie',
      title: '  Inception  ',
      year: 2010,
      posterUrl: 'https://image.tmdb.org/t/p/w342/abc.jpg',
      overview: '  Dream heist  ',
      addedAt: now,
    });

    expect(item.title).toBe('Inception');
    expect(item.status).toBe('pending');
    expect(item.progress).toBeNull();
    expect(item.ratings).toEqual({});
    expect(item.overview).toBe('Dream heist');
    expect(item.updatedAt).toEqual(now);
  });

  it('validates id, tmdbId, title, year, posterUrl and progress', () => {
    expect(() =>
      createItem({ id: ' ', spaceId, source: 'manual', type: 'movie', title: 'X', addedAt: now }),
    ).toThrow(ValidationError);

    expect(() =>
      createItem({
        id: '1',
        spaceId,
        source: 'tmdb',
        tmdbId: -5,
        type: 'movie',
        title: 'X',
        addedAt: now,
      }),
    ).toThrow(ValidationError);

    expect(() =>
      createItem({ id: '1', spaceId, source: 'manual', type: 'movie', title: '   ', addedAt: now }),
    ).toThrow(ValidationError);

    expect(() =>
      createItem({
        id: '1',
        spaceId,
        source: 'manual',
        type: 'movie',
        title: 'X',
        year: 1800,
        addedAt: now,
      }),
    ).toThrow(ValidationError);

    expect(() =>
      createItem({
        id: '1',
        spaceId,
        source: 'manual',
        type: 'movie',
        title: 'X',
        posterUrl: 'http://example.com/a.jpg',
        addedAt: now,
      }),
    ).toThrow(ValidationError);

    expect(() =>
      createItem({
        id: '1',
        spaceId,
        source: 'manual',
        type: 'movie',
        title: 'X',
        posterUrl: 'not-a-url',
        addedAt: now,
      }),
    ).toThrow(ValidationError);

    expect(() =>
      createItem({
        id: '1',
        spaceId,
        source: 'manual',
        type: 'movie',
        title: 'X',
        progress: { season: 1, episode: 1 },
        addedAt: now,
      }),
    ).toThrow(ValidationError);
  });

  it('moves status, sets progress, rates and edits immutably', () => {
    const series = createItem({
      id: 'tv-1',
      spaceId,
      source: 'manual',
      type: 'tv',
      title: 'Severance',
      addedAt: now,
    });

    const watching = moveItemStatus(series, 'watching', later);
    expect(watching.status).toBe('watching');
    expect(series.status).toBe('pending');

    const withProgress = setItemProgress(watching, { season: 2, episode: 3 }, later);
    expect(withProgress.progress).toEqual({ season: 2, episode: 3 });

    const rated = rateItem(withProgress, ' Ana ', 5, later);
    expect(rated.ratings).toEqual({ Ana: 5 });

    const unrated = rateItem(rated, 'Ana', null, later);
    expect(unrated.ratings).toEqual({});

    const edited = editItem(unrated, { title: 'Severance (TV)', notes: 'Great' }, later);
    expect(edited.title).toBe('Severance (TV)');
    expect(edited.notes).toBe('Great');

    const convertedToMovie = editItem(withProgress, { type: 'movie' }, later);
    expect(convertedToMovie.progress).toBeNull();
  });
});
