import { createItem, Item } from '../../domain/entities/item';
import { DuplicateItemError } from '../../domain/errors';
import { findDuplicate } from '../../domain/rules/duplicates';
import { SpaceId } from '../../domain/value-objects/space-id';
import { AddManualItemInput } from '../dto';
import { ChangeNotifier } from '../ports/change-notifier';
import { Clock } from '../ports/clock';
import { IdGenerator } from '../ports/id-generator';
import { ItemRepository } from '../ports/item-repository';

export class AddManualItem {
  constructor(
    private readonly repository: ItemRepository,
    private readonly notifier: ChangeNotifier,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async execute(spaceId: SpaceId, input: AddManualItemInput): Promise<Item> {
    const existing = await this.repository.listBySpace(spaceId);
    const duplicate = findDuplicate(existing, {
      tmdbId: null,
      type: input.type,
      title: input.title,
      year: input.year ?? null,
    });
    if (duplicate) {
      throw new DuplicateItemError('Item already exists in watchlist.', duplicate.id);
    }

    const item = createItem({
      id: this.ids.nextUuid(),
      spaceId,
      source: 'manual',
      tmdbId: null,
      type: input.type,
      title: input.title,
      year: input.year,
      posterUrl: input.posterUrl,
      overview: input.overview,
      status: input.status,
      notes: input.notes,
      addedAt: this.clock.now(),
    });

    await this.repository.save(item);
    await this.notifier.notifyChanged(spaceId);
    return item;
  }
}
