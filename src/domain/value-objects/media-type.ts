import { ValidationError } from '../errors';

export const MEDIA_TYPES = ['movie', 'tv'] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export function createMediaType(value: string): MediaType {
  if (value !== 'movie' && value !== 'tv') {
    throw new ValidationError(`Invalid media type: ${value}.`);
  }
  return value;
}
