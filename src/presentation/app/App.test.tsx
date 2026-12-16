import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AddItemFromCatalog } from '../../application/use-cases/add-item-from-catalog';
import { AddManualItem } from '../../application/use-cases/add-manual-item';
import { CreateSpace } from '../../application/use-cases/create-space';
import { DeleteItem } from '../../application/use-cases/delete-item';
import { EditItem } from '../../application/use-cases/edit-item';
import { ExportItems } from '../../application/use-cases/export-items';
import { ImportItems } from '../../application/use-cases/import-items';
import { JoinSpace } from '../../application/use-cases/join-space';
import { ListItems } from '../../application/use-cases/list-items';
import { ListUserSpaces } from '../../application/use-cases/list-user-spaces';
import { MoveItemStatus } from '../../application/use-cases/move-item-status';
import { RateItem } from '../../application/use-cases/rate-item';
import { SearchCatalog } from '../../application/use-cases/search-catalog';
import { SubscribeToChanges } from '../../application/use-cases/subscribe-to-changes';
import { UpdateProgress } from '../../application/use-cases/update-progress';
import {
  FixedClock,
  InMemoryAuthGateway,
  InMemoryCatalogGateway,
  InMemoryChangeNotifier,
  InMemoryItemRepository,
  InMemorySpaceRepository,
  SequentialIdGenerator,
} from '../../testing/fakes';
import { App } from './App';
import { AppServices } from './providers/ContainerProvider';

function createTestServices(): AppServices {
  const repo = new InMemoryItemRepository();
  const spaceRepo = new InMemorySpaceRepository();
  const notifier = new InMemoryChangeNotifier();
  const clock = new FixedClock();
  const ids = new SequentialIdGenerator();

  return {
    auth: new InMemoryAuthGateway(null),
    listUserSpaces: new ListUserSpaces(spaceRepo),
    createSpace: new CreateSpace(spaceRepo, ids),
    joinSpace: new JoinSpace(spaceRepo),
    listItems: new ListItems(repo),
    addItemFromCatalog: new AddItemFromCatalog(repo, notifier, clock, ids),
    addManualItem: new AddManualItem(repo, notifier, clock, ids),
    editItem: new EditItem(repo, notifier, clock),
    moveItemStatus: new MoveItemStatus(repo, notifier, clock),
    updateProgress: new UpdateProgress(repo, notifier, clock),
    rateItem: new RateItem(repo, notifier, clock),
    deleteItem: new DeleteItem(repo, notifier),
    searchCatalog: new SearchCatalog(new InMemoryCatalogGateway()),
    subscribeToChanges: new SubscribeToChanges(notifier),
    exportItems: new ExportItems(repo),
    importItems: new ImportItems(repo, notifier, clock, ids),
  };
}

describe('App', () => {
  it('renders auth page when user is not signed in', async () => {
    render(<App services={createTestServices()} />);
    expect(await screen.findByRole('heading', { name: 'Peliserie' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument();
  });
});
