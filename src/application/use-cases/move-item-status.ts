import { Item, moveItemStatus } from '../../domain/entities/item';
import { DomainError } from '../../domain/errors';
import { SpaceId } from '../../domain/value-objects/space-id';
import { MoveItemStatusInput } from '../dto';
import { ChangeNotifier } from '../ports/change-notifier';
import { Clock } from '../ports/clock';
import { ItemRepository } from '../ports/item-repository';

export class MoveItemStatus {
  constructor(
    private readonly repository: ItemRepository,
    private readonly notifier: ChangeNotifier,
    private readonly clock: Clock,
  ) {}

  async execute(spaceId: SpaceId, input: MoveItemStatusInput): Promise<Item> {
    const existing = await this.repository.findById(spaceId, input.id);
    if (!existing) {
      throw new DomainError('Item not found.');
    }

    const updated = moveItemStatus(existing, input.status, this.clock.now());
    await this.repository.save(updated);
    await this.notifier.notifyChanged(spaceId);
    return updated;
  }
}
