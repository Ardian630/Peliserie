import { CatalogItem } from '../application/dto';
import { AuthGateway, AuthUser } from '../application/ports/auth-gateway';
import { CatalogGateway } from '../application/ports/catalog-gateway';
import { ChangeNotifier, Unsubscribe } from '../application/ports/change-notifier';
import { Clock } from '../application/ports/clock';
import { IdGenerator } from '../application/ports/id-generator';
import { ItemRepository } from '../application/ports/item-repository';
import { ProfileStorage } from '../application/ports/profile-storage';
import { SpaceRepository, SpaceSummary } from '../application/ports/space-repository';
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

export class InMemoryAuthGateway implements AuthGateway {
  private currentUser: AuthUser | null = null;
  private listeners = new Set<(user: AuthUser | null) => void>();

  constructor(initialUser: AuthUser | null = null) {
    this.currentUser = initialUser;
  }

  async getSession(): Promise<AuthUser | null> {
    return this.currentUser;
  }

  async signIn(email: string): Promise<AuthUser> {
    this.currentUser = { id: 'user-1', email, displayName: email.split('@')[0] ?? 'User' };
    this.notify();
    return this.currentUser;
  }

  async signUp(email: string, _password: string, displayName: string): Promise<AuthUser> {
    this.currentUser = { id: 'user-1', email, displayName };
    this.notify();
    return this.currentUser;
  }

  async signOut(): Promise<void> {
    this.currentUser = null;
    this.notify();
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.currentUser);
    }
  }
}

export class InMemorySpaceRepository implements SpaceRepository {
  private spaces = new Map<string, SpaceSummary>();
  private memberships = new Map<string, Set<string>>();

  async listUserSpaces(userId: string): Promise<readonly SpaceSummary[]> {
    const result: SpaceSummary[] = [];
    for (const [spaceId, members] of this.memberships.entries()) {
      if (members.has(userId)) {
        const space = this.spaces.get(spaceId);
        if (space) result.push(space);
      }
    }
    return result;
  }

  async createSpace(
    spaceId: SpaceId,
    name: string,
    userId: string,
  ): Promise<SpaceSummary> {
    const summary: SpaceSummary = { id: spaceId, name };
    this.spaces.set(spaceId, summary);
    this.memberships.set(spaceId, new Set([userId]));
    return summary;
  }

  async joinSpace(spaceId: SpaceId, userId: string): Promise<void> {
    if (!this.spaces.has(spaceId)) {
      this.spaces.set(spaceId, { id: spaceId, name: 'Shared Space' });
    }
    let members = this.memberships.get(spaceId);
    if (!members) {
      members = new Set();
      this.memberships.set(spaceId, members);
    }
    members.add(userId);
  }
}
