import { SpaceId } from '../../domain/value-objects/space-id';

export interface SpaceSummary {
  readonly id: SpaceId;
  readonly name: string;
}

export interface SpaceRepository {
  listUserSpaces(userId: string): Promise<readonly SpaceSummary[]>;
  createSpace(spaceId: SpaceId, name: string, userId: string, displayName: string): Promise<SpaceSummary>;
  joinSpace(spaceId: SpaceId, userId: string, displayName: string): Promise<void>;
}
