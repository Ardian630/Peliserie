import { Item, rateItem } from '../../domain/entities/item';
import { DomainError } from '../../domain/errors';
import { SpaceId } from '../../domain/value-objects/space-id';
import { RateItemInput } from '../dto';
import { ChangeNotifier } from '../ports/change-notifier';
import { Clock } from '../ports/clock';
import { ItemRepository } from '../ports/item-repository';

export class RateItem {
  constructor(
    private readonly repository: ItemRepository,
    private readonly notifier: ChangeNotifier,
    private readonly clock: Clock,
  ) {}

  async execute(spaceId: SpaceId, input: RateItemInput): Promise<Item> {
    const existing = await this.repository.findById(spaceId, input.id);
    if (!existing) {
      throw new DomainError('Item not found.');
    }

    const updated = rateItem(existing, input.profileName, input.rating, this.clock.now());
    await this.repository.save(updated);
    await this.notifier.notifyChanged(spaceId);
    return updated;
  }
}
