import { Item } from '../../domain/entities/item';
import { SpaceId } from '../../domain/value-objects/space-id';
import { ItemRepository } from '../ports/item-repository';

export class ListItems {
  constructor(private readonly repository: ItemRepository) {}

  async execute(spaceId: SpaceId): Promise<readonly Item[]> {
    return this.repository.listBySpace(spaceId);
  }
}
