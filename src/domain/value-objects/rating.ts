import { ValidationError } from '../errors';

export type Rating = 1 | 2 | 3 | 4 | 5;

export function createRating(value: number): Rating {
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    throw new ValidationError('Rating must be an integer between 1 and 5.');
  }
  return value as Rating;
}
