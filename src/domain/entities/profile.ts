import { ValidationError } from '../errors';

export interface Profile {
  readonly name: string;
}

const MAX_PROFILE_NAME_LENGTH = 40;

export function normalizeProfileName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function createProfile(name: string): Profile {
  const normalized = normalizeProfileName(name);
  if (normalized.length === 0) {
    throw new ValidationError('Profile name cannot be empty.');
  }
  if (normalized.length > MAX_PROFILE_NAME_LENGTH) {
    throw new ValidationError(
      `Profile name cannot exceed ${MAX_PROFILE_NAME_LENGTH} characters.`,
    );
  }
  return { name: normalized };
}
