import { useCallback, useEffect, useState } from 'react';
import { Item } from '../../domain/entities/item';
import { useContainer } from '../app/providers/ContainerProvider';

interface UseItemsResult {
  readonly items: readonly Item[];
  readonly loading: boolean;
  readonly error: string | null;
  readonly refresh: () => Promise<void>;
}

export function useItems(): UseItemsResult {
  const { spaceId, services } = useContainer();
  const [items, setItems] = useState<readonly Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!spaceId || !services) {
      return;
    }
    try {
      setError(null);
      const data = await services.listItems.execute(spaceId);
      setItems(data);
    } catch {
      setError('No se pudo cargar la lista.');
    } finally {
      setLoading(false);
    }
  }, [spaceId, services]);

  useEffect(() => {
    setLoading(true);
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!spaceId || !services) {
      return;
    }

    const unsubscribe = services.subscribeToChanges.execute(spaceId, () => {
      void refresh();
    });

    const handleVisibilityOrOnline = () => {
      if (document.visibilityState === 'visible') {
        void refresh();
      }
    };

    window.addEventListener('focus', handleVisibilityOrOnline);
    window.addEventListener('online', handleVisibilityOrOnline);

    return () => {
      unsubscribe();
      window.removeEventListener('focus', handleVisibilityOrOnline);
      window.removeEventListener('online', handleVisibilityOrOnline);
    };
  }, [spaceId, services, refresh]);

  return { items, loading, error, refresh };
}
