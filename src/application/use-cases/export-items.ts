import { SpaceId } from '../../domain/value-objects/space-id';
import { ItemRepository } from '../ports/item-repository';

export class ExportItems {
  constructor(private readonly repository: ItemRepository) {}

  async execute(spaceId: SpaceId): Promise<string> {
    const items = await this.repository.listBySpace(spaceId);
    const serializable = items.map((item) => ({
      ...item,
      addedAt: item.addedAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }));
    return JSON.stringify({ version: 1, items: serializable }, null, 2);
  }
}
