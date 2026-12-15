import { ValidationError } from '../errors';

export interface Progress {
  readonly season: number;
  readonly episode: number;
}

export function createProgress(season: number, episode: number): Progress {
  if (!Number.isInteger(season) || season < 1) {
    throw new ValidationError('Season must be an integer greater than or equal to 1.');
  }
  if (!Number.isInteger(episode) || episode < 0) {
    throw new ValidationError('Episode must be an integer greater than or equal to 0.');
  }
  return { season, episode };
}
