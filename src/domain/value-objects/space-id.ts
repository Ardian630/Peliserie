import { ValidationError } from '../errors';

export type SpaceId = string & { readonly __brand: 'SpaceId' };

const MIN_SPACE_ID_LENGTH = 24;
const SPACE_ID_PATTERN = /^[A-Za-z0-9_-]+$/;

export function createSpaceId(value: string): SpaceId {
  const trimmed = value.trim();
  if (trimmed.length < MIN_SPACE_ID_LENGTH) {
    throw new ValidationError(
      `SpaceId must be at least ${MIN_SPACE_ID_LENGTH} characters long.`,
    );
  }
  if (!SPACE_ID_PATTERN.test(trimmed)) {
    throw new ValidationError('SpaceId contains invalid characters.');
  }
  return trimmed as SpaceId;
}
