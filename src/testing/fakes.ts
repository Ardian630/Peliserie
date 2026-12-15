import { CatalogItem } from '../application/dto';
import { CatalogGateway } from '../application/ports/catalog-gateway';
import { ChangeNotifier, Unsubscribe } from '../application/ports/change-notifier';
import { Clock } from '../application/ports/clock';
import { IdGenerator } from '../application/ports/id-generator';
import { ItemRepository } from '../application/ports/item-repository';
import { ProfileStorage } from '../application/ports/profile-storage';
import { SpaceStorage } from '../application/ports/space-storage';
import { Item } from '../domain/entities/item';
import { Profile } from '../domain/entities/profile';
import { SpaceId } from '../domain/value-objects/space-id';

export class InMemoryItemRepository implements ItemRepository {
  private items = new Map<string, Item>();

  async listBySpace(spaceId: SpaceId): Promise<readonly Item[]> {
    return [...this.items.values()].filter((item) => item.spaceId === spaceId);
  }

  async findById(spaceId: SpaceId, id: string): Promise<Item | null> {
    const item = this.items.get(id);
    if (!item || item.spaceId !== spaceId) {
      return null;
    }
    return item;
  }

  async save(item: Item): Promise<void> {
    this.items.set(item.id, item);
  }

  async delete(spaceId: SpaceId, id: string): Promise<void> {
    const item = this.items.get(id);
    if (item && item.spaceId === spaceId) {
      this.items.delete(id);
    }
  }
}

export class InMemoryCatalogGateway implements CatalogGateway {
  constructor(private readonly results: readonly CatalogItem[] = []) {}

  async search(query: string): Promise<readonly CatalogItem[]> {
    const lower = query.toLowerCase();
    return this.results.filter((item) => item.title.toLowerCase().includes(lower));
  }
}

export class InMemoryChangeNotifier implements ChangeNotifier {
  private listeners = new Map<string, Set<() => void>>();
  public notificationsCount = 0;

  async notifyChanged(spaceId: SpaceId): Promise<void> {
    this.notificationsCount += 1;
    const set = this.listeners.get(spaceId);
    if (set) {
      for (const listener of set) {
        listener();
      }
    }
  }

  subscribe(spaceId: SpaceId, onChange: () => void): Unsubscribe {
    let set = this.listeners.get(spaceId);
    if (!set) {
      set = new Set();
      this.listeners.set(spaceId, set);
    }
    set.add(onChange);
    return () => {
      set?.delete(onChange);
    };
  }
}

export class InMemorySpaceStorage implements SpaceStorage {
  private spaceId: SpaceId | null = null;

  getSpaceId(): SpaceId | null {
    return this.spaceId;
  }

  setSpaceId(spaceId: SpaceId): void {
    this.spaceId = spaceId;
  }

  clearSpaceId(): void {
    this.spaceId = null;
  }
}

export class InMemoryProfileStorage implements ProfileStorage {
  private profile: Profile | null = null;

  getProfile(): Profile | null {
    return this.profile;
  }

  setProfile(profile: Profile): void {
    this.profile = profile;
  }
}

export class FixedClock implements Clock {
  constructor(private current: Date = new Date('2026-01-15T12:00:00.000Z')) {}

  now(): Date {
    return this.current;
  }

  advance(date: Date): void {
    this.current = date;
  }
}

export class SequentialIdGenerator implements IdGenerator {
  private counter = 0;

  nextUuid(): string {
    this.counter += 1;
    return `00000000-0000-4000-8000-${String(this.counter).padStart(12, '0')}`;
  }

  nextSpaceId(): string {
    this.counter += 1;
    return `space_${String(this.counter).padStart(18, '0')}`;
  }
}
