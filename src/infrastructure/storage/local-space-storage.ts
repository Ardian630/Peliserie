import { SpaceStorage } from '../../application/ports/space-storage';
import { createSpaceId, SpaceId } from '../../domain/value-objects/space-id';

const STORAGE_KEY = 'peliserie_space_id';

export class LocalSpaceStorage implements SpaceStorage {
  getSpaceId(): SpaceId | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return createSpaceId(raw);
    } catch {
      return null;
    }
  }

  setSpaceId(spaceId: SpaceId): void {
    localStorage.setItem(STORAGE_KEY, spaceId);
  }

  clearSpaceId(): void {
    localStorage.removeItem(STORAGE_KEY);
  }
}
