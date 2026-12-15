import { createSpaceId, SpaceId } from '../../domain/value-objects/space-id';
import { IdGenerator } from '../ports/id-generator';
import { SpaceStorage } from '../ports/space-storage';

export class CreateSpace {
  constructor(
    private readonly storage: SpaceStorage,
    private readonly ids: IdGenerator,
  ) {}

  execute(): SpaceId {
    const spaceId = createSpaceId(this.ids.nextSpaceId());
    this.storage.setSpaceId(spaceId);
    return spaceId;
  }
}
