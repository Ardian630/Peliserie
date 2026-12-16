import { describe, expect, it, vi } from 'vitest';
import { DuplicateItemError, ValidationError } from '../../domain/errors';
import { createSpaceId } from '../../domain/value-objects/space-id';
import {
  FixedClock,
  InMemoryCatalogGateway,
  InMemoryChangeNotifier,
  InMemoryItemRepository,
  InMemoryProfileStorage,
  InMemorySpaceRepository,
  SequentialIdGenerator,
} from '../../testing/fakes';
import { AddItemFromCatalog } from './add-item-from-catalog';
import { AddManualItem } from './add-manual-item';
import { CreateSpace } from './create-space';
import { DeleteItem } from './delete-item';
import { EditItem } from './edit-item';
import { ExportItems } from './export-items';
import { ImportItems } from './import-items';
import { JoinSpace } from './join-space';
import { ListItems } from './list-items';
import { ListUserSpaces } from './list-user-spaces';
import { MoveItemStatus } from './move-item-status';
import { RateItem } from './rate-item';
import { SearchCatalog } from './search-catalog';
import { SetProfileName } from './set-profile-name';
import { SubscribeToChanges } from './subscribe-to-changes';
import { UpdateProgress } from './update-progress';

const spaceId = createSpaceId('space_12345678901234567890');

function createDeps() {
  return {
    repo: new InMemoryItemRepository(),
    notifier: new InMemoryChangeNotifier(),
    clock: new FixedClock(),
    ids: new SequentialIdGenerator(),
  };
}

describe('Application use cases', () => {
  it('adds from catalog, prevents duplicates, lists, edits, moves, rates, updates progress and deletes', async () => {
    const { repo, notifier, clock, ids } = createDeps();
    const addFromCatalog = new AddItemFromCatalog(repo, notifier, clock, ids);
    const listItems = new ListItems(repo);
    const editItem = new EditItem(repo, notifier, clock);
    const moveStatus = new MoveItemStatus(repo, notifier, clock);
    const updateProgress = new UpdateProgress(repo, notifier, clock);
    const rateItem = new RateItem(repo, notifier, clock);
    const deleteItem = new DeleteItem(repo, notifier);

    const added = await addFromCatalog.execute(spaceId, {
      tmdbId: 100,
      type: 'tv',
      title: 'Severance',
      year: 2022,
      posterUrl: 'https://image.tmdb.org/t/p/w342/sev.jpg',
      overview: 'Office mystery',
    });

    await expect(
      addFromCatalog.execute(spaceId, {
        tmdbId: 100,
        type: 'tv',
        title: 'Severance',
        year: 2022,
        posterUrl: null,
        overview: null,
      }),
    ).rejects.toThrow(DuplicateItemError);

    expect(await listItems.execute(spaceId)).toHaveLength(1);

    const moved = await moveStatus.execute(spaceId, { id: added.id, status: 'watching' });
    expect(moved.status).toBe('watching');

    const progressed = await updateProgress.execute(spaceId, {
      id: added.id,
      progress: { season: 1, episode: 4 },
    });
    expect(progressed.progress).toEqual({ season: 1, episode: 4 });

    const rated = await rateItem.execute(spaceId, {
      id: added.id,
      profileName: 'Ana',
      rating: 5,
    });
    expect(rated.ratings).toEqual({ Ana: 5 });

    const edited = await editItem.execute(spaceId, { id: added.id, notes: 'Must watch' });
    expect(edited.notes).toBe('Must watch');

    await deleteItem.execute(spaceId, added.id);
    expect(await listItems.execute(spaceId)).toHaveLength(0);
    expect(notifier.notificationsCount).toBe(6);
  });

  it('adds manual item and prevents duplicates', async () => {
    const { repo, notifier, clock, ids } = createDeps();
    const addManual = new AddManualItem(repo, notifier, clock, ids);

    const item = await addManual.execute(spaceId, {
      type: 'movie',
      title: 'Local Indie Film',
      year: 2024,
    });
    expect(item.source).toBe('manual');

    await expect(
      addManual.execute(spaceId, { type: 'movie', title: 'local indie film', year: 2024 }),
    ).rejects.toThrow(DuplicateItemError);
  });

  it('searches catalog and ignores blank queries', async () => {
    const gateway = new InMemoryCatalogGateway([
      {
        tmdbId: 1,
        type: 'movie',
        title: 'Dune',
        year: 2021,
        posterUrl: null,
        overview: null,
      },
    ]);
    const search = new SearchCatalog(gateway);

    expect(await search.execute('   ')).toEqual([]);
    expect(await search.execute('dune')).toHaveLength(1);
  });

  it('manages space, profile and change subscriptions', async () => {
    const spaceRepo = new InMemorySpaceRepository();
    const profileStorage = new InMemoryProfileStorage();
    const ids = new SequentialIdGenerator();
    const notifier = new InMemoryChangeNotifier();

    const createSpace = new CreateSpace(spaceRepo, ids);
    const joinSpace = new JoinSpace(spaceRepo);
    const listSpaces = new ListUserSpaces(spaceRepo);
    const setProfile = new SetProfileName(profileStorage);
    const subscribe = new SubscribeToChanges(notifier);

    const created = await createSpace.execute('Casa', 'user-1', 'Carlos');
    expect(created.name).toBe('Casa');

    const joined = await joinSpace.execute('another_valid_space_id_12345', 'user-1', 'Carlos');
    const userSpaces = await listSpaces.execute('user-1');
    expect(userSpaces).toHaveLength(2);

    const profile = setProfile.execute('  Carlos  ');
    expect(profile).toEqual({ name: 'Carlos' });

    const listener = vi.fn();
    const unsub = subscribe.execute(joined, listener);
    await notifier.notifyChanged(joined);
    expect(listener).toHaveBeenCalledTimes(1);
    unsub();
    await notifier.notifyChanged(joined);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('exports and imports items skipping duplicates and rejecting invalid json', async () => {
    const { repo, notifier, clock, ids } = createDeps();
    const addManual = new AddManualItem(repo, notifier, clock, ids);
    const exportItems = new ExportItems(repo);
    const importItems = new ImportItems(repo, notifier, clock, ids);

    await addManual.execute(spaceId, { type: 'movie', title: 'Movie A', year: 2020 });
    const json = await exportItems.execute(spaceId);

    const res1 = await importItems.execute(spaceId, json);
    expect(res1).toEqual({ imported: 0, skipped: 1 });

    const otherSpace = createSpaceId('other_space_12345678901234');
    const res2 = await importItems.execute(otherSpace, json);
    expect(res2).toEqual({ imported: 1, skipped: 0 });

    await expect(importItems.execute(spaceId, 'not-json')).rejects.toThrow(ValidationError);
  });
});
