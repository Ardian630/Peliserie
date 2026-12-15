import { WATCH_STATUSES, WatchStatus } from '../value-objects/watch-status';

export function canTransitionStatus(from: WatchStatus, to: WatchStatus): boolean {
  return WATCH_STATUSES.includes(from) && WATCH_STATUSES.includes(to);
}

export function getNextStatuses(current: WatchStatus): readonly WatchStatus[] {
  return WATCH_STATUSES.filter((status) => status !== current);
}
