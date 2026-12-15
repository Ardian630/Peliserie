import { ValidationError } from '../errors';

export const WATCH_STATUSES = ['pending', 'watching', 'watched'] as const;
export type WatchStatus = (typeof WATCH_STATUSES)[number];

export function createWatchStatus(value: string): WatchStatus {
  if (value !== 'pending' && value !== 'watching' && value !== 'watched') {
    throw new ValidationError(`Invalid watch status: ${value}.`);
  }
  return value;
}
