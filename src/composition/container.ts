import { AuthGateway } from '../application/ports/auth-gateway';
import { AddItemFromCatalog } from '../application/use-cases/add-item-from-catalog';
import { AddManualItem } from '../application/use-cases/add-manual-item';
import { CreateSpace } from '../application/use-cases/create-space';
import { DeleteItem } from '../application/use-cases/delete-item';
import { EditItem } from '../application/use-cases/edit-item';
import { ExportItems } from '../application/use-cases/export-items';
import { ImportItems } from '../application/use-cases/import-items';
import { JoinSpace } from '../application/use-cases/join-space';
import { ListItems } from '../application/use-cases/list-items';
import { ListUserSpaces } from '../application/use-cases/list-user-spaces';
import { MoveItemStatus } from '../application/use-cases/move-item-status';
import { RateItem } from '../application/use-cases/rate-item';
import { SearchCatalog } from '../application/use-cases/search-catalog';
import { SubscribeToChanges } from '../application/use-cases/subscribe-to-changes';
import { UpdateProgress } from '../application/use-cases/update-progress';
import { loadEnv } from '../infrastructure/config/env';
import { createSupabaseClient } from '../infrastructure/supabase/client';
import { SupabaseAuthGateway } from '../infrastructure/supabase/supabase-auth-gateway';
import { SupabaseChangeNotifier } from '../infrastructure/supabase/supabase-change-notifier';
import { SupabaseItemRepository } from '../infrastructure/supabase/supabase-item-repository';
import { SupabaseSpaceRepository } from '../infrastructure/supabase/supabase-space-repository';
import { CryptoIdGenerator } from '../infrastructure/system/crypto-id-generator';
import { SystemClock } from '../infrastructure/system/system-clock';
import { TmdbCatalogGateway } from '../infrastructure/tmdb/tmdb-catalog-gateway';

export interface AppContainer {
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

export function createContainer(): AppContainer {
  const env = loadEnv();
  const clock = new SystemClock();
  const ids = new CryptoIdGenerator();

  const supabase = createSupabaseClient(env.supabaseUrl, env.supabaseAnonKey);
  const auth = new SupabaseAuthGateway(supabase);
  const spaceRepository = new SupabaseSpaceRepository(supabase);
  const itemRepository = new SupabaseItemRepository(supabase);
  const notifier = new SupabaseChangeNotifier(supabase);
  const catalog = new TmdbCatalogGateway(env.tmdbApiKey);

  return {
    auth,
    listUserSpaces: new ListUserSpaces(spaceRepository),
    createSpace: new CreateSpace(spaceRepository, ids),
    joinSpace: new JoinSpace(spaceRepository),
    listItems: new ListItems(itemRepository),
    addItemFromCatalog: new AddItemFromCatalog(itemRepository, notifier, clock, ids),
    addManualItem: new AddManualItem(itemRepository, notifier, clock, ids),
    editItem: new EditItem(itemRepository, notifier, clock),
    moveItemStatus: new MoveItemStatus(itemRepository, notifier, clock),
    updateProgress: new UpdateProgress(itemRepository, notifier, clock),
    rateItem: new RateItem(itemRepository, notifier, clock),
    deleteItem: new DeleteItem(itemRepository, notifier),
    searchCatalog: new SearchCatalog(catalog),
    subscribeToChanges: new SubscribeToChanges(notifier),
    exportItems: new ExportItems(itemRepository),
    importItems: new ImportItems(itemRepository, notifier, clock, ids),
  };
}
