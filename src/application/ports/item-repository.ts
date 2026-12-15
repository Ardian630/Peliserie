import { Item } from '../../domain/entities/item';
import { SpaceId } from '../../domain/value-objects/space-id';

export interface ItemRepository {
  listBySpace(spaceId: SpaceId): Promise<readonly Item[]>;
  findById(spaceId: SpaceId, id: string): Promise<Item | null>;
  save(item: Item): Promise<void>;
  delete(spaceId: SpaceId, id: string): Promise<void>;
}
