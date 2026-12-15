import { createItem, ItemSource } from '../../domain/entities/item';
import { ValidationError } from '../../domain/errors';
import { findDuplicate } from '../../domain/rules/duplicates';
import { createMediaType } from '../../domain/value-objects/media-type';
import { createProgress } from '../../domain/value-objects/progress';
import { SpaceId } from '../../domain/value-objects/space-id';
import { createWatchStatus } from '../../domain/value-objects/watch-status';
import { ChangeNotifier } from '../ports/change-notifier';
import { Clock } from '../ports/clock';
import { IdGenerator } from '../ports/id-generator';
import { ItemRepository } from '../ports/item-repository';

export interface ImportResult {
  readonly imported: number;
  readonly skipped: number;
}

interface RawExportedItem {
  source?: unknown;
  tmdbId?: unknown;
  type?: unknown;
  title?: unknown;
  year?: unknown;
  posterUrl?: unknown;
  overview?: unknown;
  status?: unknown;
  progress?: unknown;
  ratings?: unknown;
  notes?: unknown;
  addedAt?: unknown;
  updatedAt?: unknown;
}

export class ImportItems {
  constructor(
    private readonly repository: ItemRepository,
    private readonly notifier: ChangeNotifier,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async execute(spaceId: SpaceId, json: string): Promise<ImportResult> {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      throw new ValidationError('Invalid JSON format.');
    }

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('items' in parsed) ||
      !Array.isArray((parsed as { items: unknown }).items)
    ) {
      throw new ValidationError('Invalid backup structure.');
    }

    const existing = [...(await this.repository.listBySpace(spaceId))];
    let imported = 0;
    let skipped = 0;

    for (const raw of (parsed as { items: RawExportedItem[] }).items) {
      const type = createMediaType(String(raw.type ?? ''));
      const title = String(raw.title ?? '');
      const tmdbId = typeof raw.tmdbId === 'number' ? raw.tmdbId : null;
      const year = typeof raw.year === 'number' ? raw.year : null;

      if (findDuplicate(existing, { tmdbId, type, title, year })) {
        skipped += 1;
        continue;
      }

      const source: ItemSource = raw.source === 'tmdb' ? 'tmdb' : 'manual';
      const status = raw.status ? createWatchStatus(String(raw.status)) : 'pending';
      const rawProgress = raw.progress as { season?: unknown; episode?: unknown } | null | undefined;
      const progress =
        rawProgress && typeof rawProgress.season === 'number' && typeof rawProgress.episode === 'number'
          ? createProgress(rawProgress.season, rawProgress.episode)
          : null;

      const addedAt = typeof raw.addedAt === 'string' ? new Date(raw.addedAt) : this.clock.now();
      const updatedAt =
        typeof raw.updatedAt === 'string' ? new Date(raw.updatedAt) : this.clock.now();

      const item = createItem({
        id: this.ids.nextUuid(),
        spaceId,
        source,
        tmdbId,
        type,
        title,
        year,
        posterUrl: typeof raw.posterUrl === 'string' ? raw.posterUrl : null,
        overview: typeof raw.overview === 'string' ? raw.overview : null,
        status,
        progress,
        ratings:
          typeof raw.ratings === 'object' && raw.ratings !== null
            ? (raw.ratings as Record<string, number>)
            : undefined,
        notes: typeof raw.notes === 'string' ? raw.notes : null,
        addedAt: Number.isNaN(addedAt.getTime()) ? this.clock.now() : addedAt,
        updatedAt: Number.isNaN(updatedAt.getTime()) ? this.clock.now() : updatedAt,
      });

      await this.repository.save(item);
      existing.push(item);
      imported += 1;
    }

    if (imported > 0) {
      await this.notifier.notifyChanged(spaceId);
    }

    return { imported, skipped };
  }
}
