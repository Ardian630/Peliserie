import { Star } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Item } from '../../../domain/entities/item';
import { Rating } from '../../../domain/value-objects/rating';
import { useContainer } from '../../app/providers/ContainerProvider';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';

interface ItemDetailModalProps {
  readonly item: Item | null;
  readonly onClose: () => void;
  readonly onUpdated: () => Promise<void>;
}

const RATINGS: readonly Rating[] = [1, 2, 3, 4, 5];

export function ItemDetailModal({ item, onClose, onUpdated }: ItemDetailModalProps) {
  const { spaceId, profileName, services } = useContainer();
  const [season, setSeason] = useState('1');
  const [episode, setEpisode] = useState('0');
  const [savingProgress, setSavingProgress] = useState(false);

  useEffect(() => {
    if (!item) return;
    setSeason(String(item.progress?.season ?? 1));
    setEpisode(String(item.progress?.episode ?? 0));
  }, [item]);

  if (!item) {
    return null;
  }

  const myRating = profileName ? item.ratings[profileName] ?? null : null;

  const handleRate = async (value: Rating) => {
    if (!spaceId || !services || !profileName) return;
    const nextRating = myRating === value ? null : value;
    await services.rateItem.execute(spaceId, {
      id: item.id,
      profileName,
      rating: nextRating,
    });
    await onUpdated();
  };

  const handleSaveProgress = async (event: FormEvent) => {
    event.preventDefault();
    if (!spaceId || !services || item.type !== 'tv') return;
    setSavingProgress(true);
    try {
      const parsedSeason = Math.max(1, Number.parseInt(season, 10) || 1);
      const parsedEpisode = Math.max(0, Number.parseInt(episode, 10) || 0);
      await services.updateProgress.execute(spaceId, {
        id: item.id,
        progress: { season: parsedSeason, episode: parsedEpisode },
      });
      await onUpdated();
    } finally {
      setSavingProgress(false);
    }
  };

  return (
    <Modal open={true} title={item.title} onClose={onClose}>
      <div className="space-y-5">
        {item.overview ? (
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {item.overview}
          </p>
        ) : null}

        {item.notes ? (
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm dark:border-neutral-800 dark:bg-neutral-950">
            <span className="font-medium">Notas: </span>
            <span className="text-neutral-600 dark:text-neutral-300">{item.notes}</span>
          </div>
        ) : null}

        {item.type === 'tv' ? (
          <form
            onSubmit={handleSaveProgress}
            className="space-y-3 border-t border-neutral-200 pt-4 dark:border-neutral-800"
          >
            <h3 className="text-sm font-medium">Progreso</h3>
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-xs text-neutral-500" htmlFor="progress-season">
                  Temporada
                </label>
                <input
                  id="progress-season"
                  type="number"
                  min={1}
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent px-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs text-neutral-500" htmlFor="progress-episode">
                  Episodio
                </label>
                <input
                  id="progress-episode"
                  type="number"
                  min={0}
                  value={episode}
                  onChange={(e) => setEpisode(e.target.value)}
                  className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent px-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
                />
              </div>
              <Button type="submit" variant="secondary" disabled={savingProgress}>
                Guardar
              </Button>
            </div>
          </form>
        ) : null}

        <div className="space-y-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
          <h3 className="text-sm font-medium">Tu valoración</h3>
          <div className="flex items-center gap-1">
            {RATINGS.map((value) => {
              const filled = myRating !== null && value <= myRating;
              return (
                <button
                  key={value}
                  type="button"
                  aria-label={`Valorar con ${value} estrellas`}
                  onClick={() => handleRate(value)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:hover:bg-neutral-800"
                >
                  <Star
                    className={`h-5 w-5 ${
                      filled
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-neutral-300 dark:text-neutral-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {Object.keys(item.ratings).length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {Object.entries(item.ratings).map(([name, score]) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                >
                  <span>{name}:</span>
                  <span className="font-medium">{score}/5</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
