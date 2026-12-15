import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
import { createItem } from '../../../domain/entities/item';
import { createSpaceId } from '../../../domain/value-objects/space-id';
import {
  FixedClock,
  InMemoryCatalogGateway,
  InMemoryChangeNotifier,
  InMemoryItemRepository,
  InMemoryProfileStorage,
  InMemorySpaceStorage,
  SequentialIdGenerator,
} from '../../../testing/fakes';
import { App } from '../../app/App';
import { AppServices, OnboardingServices } from '../../app/providers/ContainerProvider';

const spaceId = createSpaceId('space_12345678901234567890');
const now = new Date('2026-01-15T12:00:00.000Z');

function setupApp(initialItems: ReturnType<typeof createItem>[] = []) {
  const spaceStorage = new InMemorySpaceStorage();
  spaceStorage.setSpaceId(spaceId);
  const profileStorage = new InMemoryProfileStorage();
  profileStorage.setProfile({ name: 'Ana' });

  const repo = new InMemoryItemRepository();
  for (const item of initialItems) {
    void repo.save(item);
  }
  const notifier = new InMemoryChangeNotifier();
  const clock = new FixedClock(now);
  const ids = new SequentialIdGenerator();

  const onboarding: OnboardingServices = {
    spaceStorage,
    profileStorage,
    createSpace: new CreateSpace(spaceStorage, ids),
    joinSpace: new JoinSpace(spaceStorage),
    setProfileName: new SetProfileName(profileStorage),
  };

  const appServices: AppServices = {
    ...onboarding,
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

  render(<App onboarding={onboarding} createAppServices={() => appServices} />);
}

describe('WatchlistPage', () => {
  it('displays items, filters by type, moves status and deletes', async () => {
    setupApp([
      createItem({
        id: '1',
        spaceId,
        source: 'manual',
        type: 'movie',
        title: 'Inception',
        year: 2010,
        addedAt: now,
      }),
      createItem({
        id: '2',
        spaceId,
        source: 'manual',
        type: 'tv',
        title: 'Dark',
        year: 2017,
        addedAt: now,
      }),
    ]);

    expect(await screen.findByText('Inception')).toBeInTheDocument();
    expect(screen.getByText('Dark')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Series' }));
    expect(screen.queryByText('Inception')).not.toBeInTheDocument();
    expect(screen.getByText('Dark')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Todo' }));
    const moveButtons = screen.getAllByRole('button', { name: 'Mover a Viendo' });
    fireEvent.click(moveButtons[0]!);

    await waitFor(() => {
      expect(screen.queryByText('Inception')).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Viendo/i }));
    expect(await screen.findByText('Inception')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar Inception' }));
    await waitFor(() => {
      expect(screen.queryByText('Inception')).not.toBeInTheDocument();
    });
  });

  it('allows adding a manual item from search modal when no results are found', async () => {
    setupApp([]);
    fireEvent.click(await screen.findByRole('button', { name: /Añadir/i }));

    const searchInput = screen.getByPlaceholderText('Escribe un título...');
    fireEvent.change(searchInput, { target: { value: 'Mi Corto Indie' } });

    fireEvent.click(screen.getByRole('button', { name: 'Añadir manualmente' }));
    expect(screen.getByRole('dialog', { name: 'Añadir manualmente' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(await screen.findByText('Mi Corto Indie')).toBeInTheDocument();
  });
});
