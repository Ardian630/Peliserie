import { describe, expect, it } from 'vitest';
import { ValidationError } from '../errors';
import { createMediaType } from './media-type';
import { createProgress } from './progress';
import { createRating } from './rating';
import { createSpaceId } from './space-id';
import { createWatchStatus } from './watch-status';

describe('SpaceId', () => {
  it('accepts a valid 24+ char id', () => {
    const id = createSpaceId('  abcDEF_1234567890-ghijkl  ');
    expect(id).toBe('abcDEF_1234567890-ghijkl');
  });

  it('rejects shorter ids', () => {
    expect(() => createSpaceId('short_id')).toThrow(ValidationError);
  });

  it('rejects invalid characters', () => {
    expect(() => createSpaceId('abcDEF1234567890!@#$%^&*(')).toThrow(ValidationError);
  });
});

describe('Rating', () => {
  it('accepts integers 1 to 5', () => {
    expect(createRating(1)).toBe(1);
    expect(createRating(5)).toBe(5);
  });

  it('rejects out of range or non-integer values', () => {
    expect(() => createRating(0)).toThrow(ValidationError);
    expect(() => createRating(6)).toThrow(ValidationError);
    expect(() => createRating(3.5)).toThrow(ValidationError);
  });
});

describe('Progress', () => {
  it('accepts valid season and episode', () => {
    expect(createProgress(1, 0)).toEqual({ season: 1, episode: 0 });
    expect(createProgress(3, 12)).toEqual({ season: 3, episode: 12 });
  });

  it('rejects invalid season or episode', () => {
    expect(() => createProgress(0, 1)).toThrow(ValidationError);
    expect(() => createProgress(1, -1)).toThrow(ValidationError);
    expect(() => createProgress(1.5, 1)).toThrow(ValidationError);
    expect(() => createProgress(1, 2.5)).toThrow(ValidationError);
  });
});

describe('MediaType', () => {
  it('accepts movie and tv', () => {
    expect(createMediaType('movie')).toBe('movie');
    expect(createMediaType('tv')).toBe('tv');
  });

  it('rejects unknown media types', () => {
    expect(() => createMediaType('book')).toThrow(ValidationError);
  });
});

describe('WatchStatus', () => {
  it('accepts pending, watching and watched', () => {
    expect(createWatchStatus('pending')).toBe('pending');
    expect(createWatchStatus('watching')).toBe('watching');
    expect(createWatchStatus('watched')).toBe('watched');
  });

  it('rejects unknown statuses', () => {
    expect(() => createWatchStatus('dropped')).toThrow(ValidationError);
  });
});
