import { SpaceId } from '../../domain/value-objects/space-id';
import { ChangeNotifier } from '../ports/change-notifier';
import { ItemRepository } from '../ports/item-repository';

export class DeleteItem {
  constructor(
    private readonly repository: ItemRepository,
    private readonly notifier: ChangeNotifier,
  ) {}

  async execute(spaceId: SpaceId, id: string): Promise<void> {
    await this.repository.delete(spaceId, id);
    await this.notifier.notifyChanged(spaceId);
  }
}
