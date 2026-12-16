import { SpaceRepository, SpaceSummary } from '../ports/space-repository';

export class ListUserSpaces {
  constructor(private readonly repository: SpaceRepository) {}

  async execute(userId: string): Promise<readonly SpaceSummary[]> {
    return this.repository.listUserSpaces(userId);
  }
}
