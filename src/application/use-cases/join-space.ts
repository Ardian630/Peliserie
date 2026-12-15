import { createSpaceId, SpaceId } from '../../domain/value-objects/space-id';
import { SpaceStorage } from '../ports/space-storage';

export class JoinSpace {
  constructor(private readonly storage: SpaceStorage) {}

  execute(rawSpaceId: string): SpaceId {
    const spaceId = createSpaceId(rawSpaceId);
    this.storage.setSpaceId(spaceId);
    return spaceId;
  }
}
