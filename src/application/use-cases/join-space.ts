import { createSpaceId, SpaceId } from '../../domain/value-objects/space-id';
import { SpaceRepository } from '../ports/space-repository';

export class JoinSpace {
  constructor(private readonly repository: SpaceRepository) {}

  async execute(rawSpaceId: string, userId: string, displayName: string): Promise<SpaceId> {
    const spaceId = createSpaceId(rawSpaceId);
    await this.repository.joinSpace(spaceId, userId, displayName);
    return spaceId;
  }
}
