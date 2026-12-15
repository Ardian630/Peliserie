import { editItem, Item } from '../../domain/entities/item';
import { DomainError } from '../../domain/errors';
import { SpaceId } from '../../domain/value-objects/space-id';
import { EditItemInput } from '../dto';
import { ChangeNotifier } from '../ports/change-notifier';
import { Clock } from '../ports/clock';
import { ItemRepository } from '../ports/item-repository';

export class EditItem {
  constructor(
    private readonly repository: ItemRepository,
    private readonly notifier: ChangeNotifier,
    private readonly clock: Clock,
  ) {}

  async execute(spaceId: SpaceId, input: EditItemInput): Promise<Item> {
    const existing = await this.repository.findById(spaceId, input.id);
    if (!existing) {
      throw new DomainError('Item not found.');
    }

    const updated = editItem(existing, input, this.clock.now());
    await this.repository.save(updated);
    await this.notifier.notifyChanged(spaceId);
    return updated;
  }
}
