import { Item } from '../entities/item';
import { MediaType } from '../value-objects/media-type';

export interface DuplicateCandidate {
  readonly tmdbId: number | null;
  readonly type: MediaType;
  readonly title: string;
  readonly year: number | null;
}

export function normalizeTitle(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

export function findDuplicate(
  items: readonly Item[],
  candidate: DuplicateCandidate,
): Item | undefined {
  if (candidate.tmdbId !== null) {
    const byTmdb = items.find((item) => item.tmdbId === candidate.tmdbId);
    if (byTmdb) {
      return byTmdb;
    }
  }

  const normalizedCandidateTitle = normalizeTitle(candidate.title);
  return items.find((item) => {
    if (item.type !== candidate.type) {
      return false;
    }
    if (normalizeTitle(item.title) !== normalizedCandidateTitle) {
      return false;
    }
    if (item.year !== null && candidate.year !== null) {
      return item.year === candidate.year;
    }
    return true;
  });
}
