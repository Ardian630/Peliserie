import { Check, Clock, Eye, Film, Pencil, Star, Trash2, Tv } from 'lucide-react';
import { Item } from '../../../domain/entities/item';
import { getNextStatuses } from '../../../domain/rules/status-transitions';
import { WatchStatus } from '../../../domain/value-objects/watch-status';
import { IconButton } from '../../components/IconButton';

interface ItemCardProps {
  readonly item: Item;
  readonly onOpenDetail: (item: Item) => void;
  readonly onMoveStatus: (id: string, status: WatchStatus) => void;
  readonly onEdit: (item: Item) => void;
  readonly onDelete: (id: string) => void;
}

const STATUS_LABEL: Record<WatchStatus, string> = {
  pending: 'Mover a Pendiente',
  watching: 'Mover a Viendo',
  watched: 'Mover a Vista',
};

function StatusIcon({ status }: { status: WatchStatus }) {
  if (status === 'pending') return <Clock className="h-4 w-4" />;
  if (status === 'watching') return <Eye className="h-4 w-4" />;
  return <Check className="h-4 w-4" />;
}

export function ItemCard({ item, onOpenDetail, onMoveStatus, onEdit, onDelete }: ItemCardProps) {
  const nextStatuses = getNextStatuses(item.status);
  const ratingEntries = Object.entries(item.ratings);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <button
        type="button"
        onClick={() => onOpenDetail(item)}
        className="relative aspect-[2/3] w-full overflow-hidden bg-neutral-100 text-left focus-visible:outline-2 focus-visible:outline-indigo-600 dark:bg-neutral-800"
      >
        {item.posterUrl ? (
          <img
            src={item.posterUrl}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-neutral-400 dark:text-neutral-600">
            {item.type === 'movie' ? <Film className="h-10 w-10" /> : <Tv className="h-10 w-10" />}
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3">
        <div>
          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="line-clamp-2 text-left text-sm font-medium leading-snug hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            {item.title}
          </button>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            {item.type === 'movie' ? 'Película' : 'Serie'}
            {item.year ? ` · ${item.year}` : ''}
            {item.progress ? ` · T${item.progress.season} E${item.progress.episode}` : ''}
          </p>
          {ratingEntries.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ratingEntries.map(([name, score]) => (
                <span
                  key={name}
                  className="inline-flex items-center gap-0.5 text-xs text-neutral-600 dark:text-neutral-300"
                >
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span>{score}</span>
                  <span className="text-neutral-400">({name})</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-neutral-100 pt-1 dark:border-neutral-800">
          <div className="flex items-center">
            {nextStatuses.map((status) => (
              <IconButton
                key={status}
                label={STATUS_LABEL[status]}
                onClick={() => onMoveStatus(item.id, status)}
              >
                <StatusIcon status={status} />
              </IconButton>
            ))}
          </div>
          <div className="flex items-center">
            <IconButton label={`Editar ${item.title}`} onClick={() => onEdit(item)}>
              <Pencil className="h-4 w-4 text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100" />
            </IconButton>
            <IconButton label={`Eliminar ${item.title}`} onClick={() => onDelete(item.id)}>
              <Trash2 className="h-4 w-4 text-neutral-400 hover:text-red-600 dark:hover:text-red-400" />
            </IconButton>
          </div>
        </div>
      </div>
    </article>
  );
}
