import { describe, expect, it } from 'vitest';
import { createItem } from '../entities/item';
import { createSpaceId } from '../value-objects/space-id';
import { findDuplicate, normalizeTitle } from './duplicates';
import { canTransitionStatus, getNextStatuses } from './status-transitions';

const spaceId = createSpaceId('space_12345678901234567890');
const now = new Date('2026-01-15T12:00:00.000Z');

describe('duplicates', () => {
  const existing = [
    createItem({
      id: '1',
      spaceId,
      source: 'tmdb',
      tmdbId: 550,
      type: 'movie',
      title: 'El Club de la Lucha',
      year: 1999,
      addedAt: now,
    }),
    createItem({
      id: '2',
      spaceId,
      source: 'manual',
      type: 'tv',
      title: 'Dark',
      year: 2017,
      addedAt: now,
    }),
  ];

  it('normalizes accents and whitespace', () => {
    expect(normalizeTitle('  El   Último  Duelo  ')).toBe('el ultimo duelo');
  });

  it('finds duplicate by tmdbId', () => {
    const dup = findDuplicate(existing, {
      tmdbId: 550,
      type: 'movie',
      title: 'Fight Club',
      year: 1999,
    });
    expect(dup?.id).toBe('1');
  });

  it('finds duplicate by normalized title, type and year', () => {
    const dup = findDuplicate(existing, {
      tmdbId: null,
      type: 'tv',
      title: '  dark ',
      year: 2017,
    });
    expect(dup?.id).toBe('2');
  });

  it('does not match different year or different type', () => {
    expect(
      findDuplicate(existing, { tmdbId: null, type: 'movie', title: 'Dark', year: 2017 }),
    ).toBeUndefined();
    expect(
      findDuplicate(existing, { tmdbId: null, type: 'tv', title: 'Dark', year: 2020 }),
    ).toBeUndefined();
  });
});

describe('status-transitions', () => {
  it('allows transitions and lists other statuses', () => {
    expect(canTransitionStatus('pending', 'watched')).toBe(true);
    expect(getNextStatuses('pending')).toEqual(['watching', 'watched']);
  });
});
