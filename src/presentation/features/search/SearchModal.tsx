import { Film, Plus, Search, Tv } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CatalogItem } from '../../../application/dto';
import { DuplicateItemError } from '../../../domain/errors';
import { useContainer } from '../../app/providers/ContainerProvider';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { useDebounce } from '../../hooks/use-debounce';

interface SearchModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onAdded: () => Promise<void>;
  readonly onOpenManual: (initialTitle: string) => void;
}

export function SearchModal({ open, onClose, onAdded, onOpenManual }: SearchModalProps) {
  const { spaceId, services } = useContainer();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 350);
  const [results, setResults] = useState<readonly CatalogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addingId, setAddingId] = useState<number | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setResults([]);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !services) return;
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    services.searchCatalog
      .execute(trimmed, controller.signal)
      .then((data) => {
        setResults(data);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        console.error('Catalog search error:', err);
        setError('No se pudo buscar en el catálogo.');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [open, debouncedQuery, services]);

  const handleAdd = async (item: CatalogItem) => {
    if (!spaceId || !services) return;
    setAddingId(item.tmdbId);
    setError(null);
    try {
      await services.addItemFromCatalog.execute(spaceId, item);
      await onAdded();
      onClose();
    } catch (err) {
      if (err instanceof DuplicateItemError) {
        setError(`"${item.title}" ya está en tu lista.`);
      } else {
        setError('No se pudo añadir el título.');
      }
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Modal open={open} title="Buscar película o serie" onClose={onClose}>
      <div className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Escribe un título..."
            className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent pr-3 pl-9 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        ) : null}

        <div className="max-h-80 space-y-2 overflow-y-auto">
          {loading ? (
            <p className="py-6 text-center text-sm text-neutral-500">Buscando...</p>
          ) : results.length > 0 ? (
            results.map((item) => (
              <div
                key={`${item.type}-${item.tmdbId}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200 p-2.5 dark:border-neutral-800"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-14 w-10 shrink-0 overflow-hidden rounded-md bg-neutral-100 dark:bg-neutral-800">
                    {item.posterUrl ? (
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-neutral-400">
                        {item.type === 'movie' ? (
                          <Film className="h-4 w-4" />
                        ) : (
                          <Tv className="h-4 w-4" />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      {item.type === 'movie' ? 'Película' : 'Serie'}
                      {item.year ? ` · ${item.year}` : ''}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={addingId === item.tmdbId}
                  onClick={() => handleAdd(item)}
                >
                  <Plus className="h-4 w-4" />
                  Añadir
                </Button>
              </div>
            ))
          ) : debouncedQuery.trim() ? (
            <div className="py-6 text-center">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                No se encontraron resultados para "{debouncedQuery.trim()}".
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-neutral-200 pt-3 dark:border-neutral-800">
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            ¿No aparece en el catálogo?
          </span>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onClose();
              onOpenManual(query.trim());
            }}
          >
            Añadir manualmente
          </Button>
        </div>
      </div>
    </Modal>
  );
}
