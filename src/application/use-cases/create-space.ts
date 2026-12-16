import { ValidationError } from '../../domain/errors';
import { createSpaceId } from '../../domain/value-objects/space-id';
import { IdGenerator } from '../ports/id-generator';
import { SpaceRepository, SpaceSummary } from '../ports/space-repository';

export class CreateSpace {
  constructor(
    private readonly repository: SpaceRepository,
    private readonly ids: IdGenerator,
  ) {}

  async execute(name: string, userId: string, displayName: string): Promise<SpaceSummary> {
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length > 80) {
      throw new ValidationError('Space name must be between 1 and 80 characters.');
    }
    const spaceId = createSpaceId(this.ids.nextSpaceId());
    return this.repository.createSpace(spaceId, trimmedName, userId, displayName);
  }
}
