import { Film, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Item } from '../../../domain/entities/item';
import { MediaType } from '../../../domain/value-objects/media-type';
import { WatchStatus } from '../../../domain/value-objects/watch-status';
import { useContainer } from '../../app/providers/ContainerProvider';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Segmented, SegmentedOption } from '../../components/Segmented';
import { TabOption, Tabs } from '../../components/Tabs';
import { useItems } from '../../hooks/use-items';
import { ItemFormModal } from '../item-form/ItemFormModal';
import { SearchModal } from '../search/SearchModal';
import { ItemCard } from './ItemCard';
import { ItemDetailModal } from './ItemDetailModal';

type TypeFilter = 'all' | MediaType;

const TYPE_OPTIONS: readonly SegmentedOption<TypeFilter>[] = [
  { id: 'all', label: 'Todo' },
  { id: 'movie', label: 'Películas' },
  { id: 'tv', label: 'Series' },
];

const EMPTY_MESSAGE: Record<WatchStatus, string> = {
  pending: 'No hay títulos pendientes todavía.',
  watching: 'No estás viendo nada ahora mismo.',
  watched: 'Aún no has marcado ningún título como visto.',
};

export function WatchlistPage() {
  const { spaceId, services } = useContainer();
  const { items, loading, error, refresh } = useItems();
  const [statusTab, setStatusTab] = useState<WatchStatus>('pending');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [detailItemId, setDetailItemId] = useState<string | null>(null);
  const [manualTitle, setManualTitle] = useState('');

  const detailItem = useMemo(
    () => items.find((item) => item.id === detailItemId) ?? null,
    [items, detailItemId],
  );

  const counts = useMemo(() => {
    const result: Record<WatchStatus, number> = { pending: 0, watching: 0, watched: 0 };
    for (const item of items) {
      result[item.status] += 1;
    }
    return result;
  }, [items]);

  const tabOptions: readonly TabOption<WatchStatus>[] = [
    { id: 'pending', label: 'Pendiente', count: counts.pending },
    { id: 'watching', label: 'Viendo', count: counts.watching },
    { id: 'watched', label: 'Vista', count: counts.watched },
  ];

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          item.status === statusTab && (typeFilter === 'all' || item.type === typeFilter),
      ),
    [items, statusTab, typeFilter],
  );

  const handleMoveStatus = async (id: string, status: WatchStatus) => {
    if (!spaceId || !services) return;
    await services.moveItemStatus.execute(spaceId, { id, status });
    await refresh();
  };

  const handleDelete = async (id: string) => {
    if (!spaceId || !services) return;
    await services.deleteItem.execute(spaceId, id);
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs options={tabOptions} value={statusTab} onChange={setStatusTab} />
        <div className="flex items-center justify-between gap-3">
          <Segmented
            options={TYPE_OPTIONS}
            value={typeFilter}
            onChange={setTypeFilter}
            ariaLabel="Filtrar por tipo"
          />
          <Button type="button" onClick={() => setSearchOpen(true)}>
            <Plus className="h-4 w-4" />
            Añadir
          </Button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[2/3] animate-pulse rounded-xl bg-neutral-200 dark:bg-neutral-800"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <EmptyState icon={<Film className="h-10 w-10" />} message={EMPTY_MESSAGE[statusTab]} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filteredItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onOpenDetail={(target) => setDetailItemId(target.id)}
              onMoveStatus={handleMoveStatus}
              onEdit={(target) => {
                setEditingItem(target);
                setManualTitle('');
                setFormOpen(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onAdded={refresh}
        onOpenManual={(initialTitle) => {
          setEditingItem(null);
          setManualTitle(initialTitle);
          setFormOpen(true);
        }}
      />

      <ItemFormModal
        open={formOpen}
        itemToEdit={editingItem}
        initialTitle={manualTitle}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        onSaved={refresh}
      />

      <ItemDetailModal
        item={detailItem}
        onClose={() => setDetailItemId(null)}
        onUpdated={refresh}
      />
    </div>
  );
}
