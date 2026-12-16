import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthGateway, AuthUser } from '../../../application/ports/auth-gateway';
import { SpaceSummary } from '../../../application/ports/space-repository';
import { AddItemFromCatalog } from '../../../application/use-cases/add-item-from-catalog';
import { AddManualItem } from '../../../application/use-cases/add-manual-item';
import { CreateSpace } from '../../../application/use-cases/create-space';
import { DeleteItem } from '../../../application/use-cases/delete-item';
import { EditItem } from '../../../application/use-cases/edit-item';
import { ExportItems } from '../../../application/use-cases/export-items';
import { ImportItems } from '../../../application/use-cases/import-items';
import { JoinSpace } from '../../../application/use-cases/join-space';
import { ListItems } from '../../../application/use-cases/list-items';
import { ListUserSpaces } from '../../../application/use-cases/list-user-spaces';
import { MoveItemStatus } from '../../../application/use-cases/move-item-status';
import { RateItem } from '../../../application/use-cases/rate-item';
import { SearchCatalog } from '../../../application/use-cases/search-catalog';
import { SubscribeToChanges } from '../../../application/use-cases/subscribe-to-changes';
import { UpdateProgress } from '../../../application/use-cases/update-progress';
import { SpaceId } from '../../../domain/value-objects/space-id';

export interface AppServices {
  readonly auth: AuthGateway;
  readonly listUserSpaces: ListUserSpaces;
  readonly createSpace: CreateSpace;
  readonly joinSpace: JoinSpace;
  readonly listItems: ListItems;
  readonly addItemFromCatalog: AddItemFromCatalog;
  readonly addManualItem: AddManualItem;
  readonly editItem: EditItem;
  readonly moveItemStatus: MoveItemStatus;
  readonly updateProgress: UpdateProgress;
  readonly rateItem: RateItem;
  readonly deleteItem: DeleteItem;
  readonly searchCatalog: SearchCatalog;
  readonly subscribeToChanges: SubscribeToChanges;
  readonly exportItems: ExportItems;
  readonly importItems: ImportItems;
}

interface ContainerContextValue {
  readonly user: AuthUser | null;
  readonly authLoading: boolean;
  readonly spaces: readonly SpaceSummary[];
  readonly spaceId: SpaceId | null;
  readonly profileName: string | null;
  readonly services: AppServices;
  readonly selectSpace: (spaceId: SpaceId) => void;
  readonly createSpace: (name: string) => Promise<SpaceId>;
  readonly joinSpace: (rawSpaceId: string) => Promise<SpaceId>;
  readonly signOut: () => Promise<void>;
}

const ContainerContext = createContext<ContainerContextValue | null>(null);

interface ContainerProviderProps {
  readonly services: AppServices;
  readonly children: ReactNode;
}

export function ContainerProvider({ services, children }: ContainerProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [spaces, setSpaces] = useState<readonly SpaceSummary[]>([]);
  const [spaceId, setSpaceId] = useState<SpaceId | null>(null);

  const loadSpaces = useCallback(
    async (userId: string) => {
      const userSpaces = await services.listUserSpaces.execute(userId);
      setSpaces(userSpaces);
      setSpaceId((current) => {
        if (current && userSpaces.some((s) => s.id === current)) {
          return current;
        }
        return userSpaces[0]?.id ?? null;
      });
    },
    [services],
  );

  useEffect(() => {
    let active = true;
    services.auth
      .getSession()
      .then(async (sessionUser) => {
        if (!active) return;
        setUser(sessionUser);
        if (sessionUser) {
          await loadSpaces(sessionUser.id);
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    const unsubscribe = services.auth.onAuthStateChange((nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        void loadSpaces(nextUser.id);
      } else {
        setSpaces([]);
        setSpaceId(null);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [services, loadSpaces]);

  const createSpace = useCallback(
    async (name: string) => {
      if (!user) throw new Error('User not authenticated.');
      const created = await services.createSpace.execute(name, user.id, user.displayName);
      await loadSpaces(user.id);
      setSpaceId(created.id);
      return created.id;
    },
    [services, user, loadSpaces],
  );

  const joinSpace = useCallback(
    async (rawSpaceId: string) => {
      if (!user) throw new Error('User not authenticated.');
      const joinedId = await services.joinSpace.execute(rawSpaceId, user.id, user.displayName);
      await loadSpaces(user.id);
      setSpaceId(joinedId);
      return joinedId;
    },
    [services, user, loadSpaces],
  );

  const signOut = useCallback(async () => {
    await services.auth.signOut();
  }, [services]);

  const value = useMemo<ContainerContextValue>(
    () => ({
      user,
      authLoading,
      spaces,
      spaceId,
      profileName: user?.displayName ?? null,
      services,
      selectSpace: setSpaceId,
      createSpace,
      joinSpace,
      signOut,
    }),
    [user, authLoading, spaces, spaceId, services, createSpace, joinSpace, signOut],
  );

  return <ContainerContext.Provider value={value}>{children}</ContainerContext.Provider>;
}

export function useContainer(): ContainerContextValue {
  const ctx = useContext(ContainerContext);
  if (!ctx) {
    throw new Error('useContainer must be used inside ContainerProvider.');
  }
  return ctx;
}
