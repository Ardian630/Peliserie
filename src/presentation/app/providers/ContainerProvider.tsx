import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { ProfileStorage } from '../../../application/ports/profile-storage';
import { SpaceStorage } from '../../../application/ports/space-storage';
import { AddItemFromCatalog } from '../../../application/use-cases/add-item-from-catalog';
import { AddManualItem } from '../../../application/use-cases/add-manual-item';
import { CreateSpace } from '../../../application/use-cases/create-space';
import { DeleteItem } from '../../../application/use-cases/delete-item';
import { EditItem } from '../../../application/use-cases/edit-item';
import { ExportItems } from '../../../application/use-cases/export-items';
import { ImportItems } from '../../../application/use-cases/import-items';
import { JoinSpace } from '../../../application/use-cases/join-space';
import { ListItems } from '../../../application/use-cases/list-items';
import { MoveItemStatus } from '../../../application/use-cases/move-item-status';
import { RateItem } from '../../../application/use-cases/rate-item';
import { SearchCatalog } from '../../../application/use-cases/search-catalog';
import { SetProfileName } from '../../../application/use-cases/set-profile-name';
import { SubscribeToChanges } from '../../../application/use-cases/subscribe-to-changes';
import { UpdateProgress } from '../../../application/use-cases/update-progress';
import { SpaceId } from '../../../domain/value-objects/space-id';

export interface OnboardingServices {
  readonly spaceStorage: SpaceStorage;
  readonly profileStorage: ProfileStorage;
  readonly createSpace: CreateSpace;
  readonly joinSpace: JoinSpace;
  readonly setProfileName: SetProfileName;
}

export interface AppServices extends OnboardingServices {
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
  readonly spaceId: SpaceId | null;
  readonly profileName: string | null;
  readonly services: AppServices | null;
  readonly createSpace: () => SpaceId;
  readonly joinSpace: (rawSpaceId: string) => SpaceId;
  readonly setProfileName: (name: string) => void;
  readonly leaveSpace: () => void;
}

const ContainerContext = createContext<ContainerContextValue | null>(null);

interface ContainerProviderProps {
  readonly onboarding: OnboardingServices;
  readonly createAppServices: (spaceId: SpaceId) => AppServices;
  readonly children: ReactNode;
}

export function ContainerProvider({
  onboarding,
  createAppServices,
  children,
}: ContainerProviderProps) {
  const [spaceId, setSpaceId] = useState<SpaceId | null>(() =>
    onboarding.spaceStorage.getSpaceId(),
  );
  const [profileName, setProfileNameState] = useState<string | null>(
    () => onboarding.profileStorage.getProfile()?.name ?? null,
  );

  const services = useMemo(
    () => (spaceId ? createAppServices(spaceId) : null),
    [spaceId, createAppServices],
  );

  const createSpace = useCallback(() => {
    const id = onboarding.createSpace.execute();
    setSpaceId(id);
    return id;
  }, [onboarding]);

  const joinSpace = useCallback(
    (rawSpaceId: string) => {
      const id = onboarding.joinSpace.execute(rawSpaceId);
      setSpaceId(id);
      return id;
    },
    [onboarding],
  );

  const setProfileName = useCallback(
    (name: string) => {
      const profile = onboarding.setProfileName.execute(name);
      setProfileNameState(profile.name);
    },
    [onboarding],
  );

  const leaveSpace = useCallback(() => {
    onboarding.spaceStorage.clearSpaceId();
    setSpaceId(null);
  }, [onboarding]);

  const value = useMemo<ContainerContextValue>(
    () => ({
      spaceId,
      profileName,
      services,
      createSpace,
      joinSpace,
      setProfileName,
      leaveSpace,
    }),
    [spaceId, profileName, services, createSpace, joinSpace, setProfileName, leaveSpace],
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
