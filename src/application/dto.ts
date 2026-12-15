import { MediaType } from '../domain/value-objects/media-type';
import { Progress } from '../domain/value-objects/progress';
import { Rating } from '../domain/value-objects/rating';
import { WatchStatus } from '../domain/value-objects/watch-status';

export interface CatalogItem {
  readonly tmdbId: number;
  readonly type: MediaType;
  readonly title: string;
  readonly year: number | null;
  readonly posterUrl: string | null;
  readonly overview: string | null;
}

export interface AddManualItemInput {
  readonly type: MediaType;
  readonly title: string;
  readonly year?: number | null;
  readonly posterUrl?: string | null;
  readonly overview?: string | null;
  readonly status?: WatchStatus;
  readonly notes?: string | null;
}

export interface EditItemInput {
  readonly id: string;
  readonly type?: MediaType;
  readonly title?: string;
  readonly year?: number | null;
  readonly posterUrl?: string | null;
  readonly overview?: string | null;
  readonly notes?: string | null;
}

export interface RateItemInput {
  readonly id: string;
  readonly profileName: string;
  readonly rating: Rating | null;
}

export interface UpdateProgressInput {
  readonly id: string;
  readonly progress: Progress | null;
}

export interface MoveItemStatusInput {
  readonly id: string;
  readonly status: WatchStatus;
}
