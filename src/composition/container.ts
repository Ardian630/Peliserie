import { AddItemFromCatalog } from '../application/use-cases/add-item-from-catalog';
import { AddManualItem } from '../application/use-cases/add-manual-item';
import { CreateSpace } from '../application/use-cases/create-space';
import { DeleteItem } from '../application/use-cases/delete-item';
import { EditItem } from '../application/use-cases/edit-item';
import { ExportItems } from '../application/use-cases/export-items';
import { ImportItems } from '../application/use-cases/import-items';
import { JoinSpace } from '../application/use-cases/join-space';
import { ListItems } from '../application/use-cases/list-items';
import { MoveItemStatus } from '../application/use-cases/move-item-status';
import { RateItem } from '../application/use-cases/rate-item';
import { SearchCatalog } from '../application/use-cases/search-catalog';
import { SetProfileName } from '../application/use-cases/set-profile-name';
import { SubscribeToChanges } from '../application/use-cases/subscribe-to-changes';
import { UpdateProgress } from '../application/use-cases/update-progress';
import { SpaceId } from '../domain/value-objects/space-id';
import { loadEnv } from '../infrastructure/config/env';
import { LocalProfileStorage } from '../infrastructure/storage/local-profile-storage';
import { LocalSpaceStorage } from '../infrastructure/storage/local-space-storage';
import { createSupabaseClient } from '../infrastructure/supabase/client';
import { SupabaseChangeNotifier } from '../infrastructure/supabase/supabase-change-notifier';
import { SupabaseItemRepository } from '../infrastructure/supabase/supabase-item-repository';
import { CryptoIdGenerator } from '../infrastructure/system/crypto-id-generator';
import { SystemClock } from '../infrastructure/system/system-clock';
import { TmdbCatalogGateway } from '../infrastructure/tmdb/tmdb-catalog-gateway';

export interface OnboardingContainer {
  readonly spaceStorage: LocalSpaceStorage;
  readonly profileStorage: LocalProfileStorage;
  readonly createSpace: CreateSpace;
  readonly joinSpace: JoinSpace;
  readonly setProfileName: SetProfileName;
}

export interface AppContainer extends OnboardingContainer {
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

export function createOnboardingContainer(): OnboardingContainer {
  const spaceStorage = new LocalSpaceStorage();
  const profileStorage = new LocalProfileStorage();
  const ids = new CryptoIdGenerator();

  return {
    spaceStorage,
    profileStorage,
    createSpace: new CreateSpace(spaceStorage, ids),
    joinSpace: new JoinSpace(spaceStorage),
    setProfileName: new SetProfileName(profileStorage),
  };
}

export function createContainer(spaceId: SpaceId): AppContainer {
  const env = loadEnv();
  const onboarding = createOnboardingContainer();
  const clock = new SystemClock();
  const ids = new CryptoIdGenerator();

  const supabase = createSupabaseClient(env.supabaseUrl, env.supabaseAnonKey, spaceId);
  const repository = new SupabaseItemRepository(supabase);
  const notifier = new SupabaseChangeNotifier(supabase);
  const catalog = new TmdbCatalogGateway(env.tmdbApiKey);

  return {
    ...onboarding,
    listItems: new ListItems(repository),
    addItemFromCatalog: new AddItemFromCatalog(repository, notifier, clock, ids),
    addManualItem: new AddManualItem(repository, notifier, clock, ids),
    editItem: new EditItem(repository, notifier, clock),
    moveItemStatus: new MoveItemStatus(repository, notifier, clock),
    updateProgress: new UpdateProgress(repository, notifier, clock),
    rateItem: new RateItem(repository, notifier, clock),
    deleteItem: new DeleteItem(repository, notifier),
    searchCatalog: new SearchCatalog(catalog),
    subscribeToChanges: new SubscribeToChanges(notifier),
    exportItems: new ExportItems(repository),
    importItems: new ImportItems(repository, notifier, clock, ids),
  };
}
