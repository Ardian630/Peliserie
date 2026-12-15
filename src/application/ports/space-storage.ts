import { SpaceId } from '../../domain/value-objects/space-id';

export interface SpaceStorage {
  getSpaceId(): SpaceId | null;
  setSpaceId(spaceId: SpaceId): void;
  clearSpaceId(): void;
}
