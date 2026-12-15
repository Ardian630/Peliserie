import { FormEvent, useEffect, useState } from 'react';
import { Item } from '../../../domain/entities/item';
import { DomainError, DuplicateItemError } from '../../../domain/errors';
import { MediaType } from '../../../domain/value-objects/media-type';
import { useContainer } from '../../app/providers/ContainerProvider';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';

interface ItemFormModalProps {
  readonly open: boolean;
  readonly itemToEdit?: Item | null;
  readonly initialTitle?: string;
  readonly onClose: () => void;
  readonly onSaved: () => Promise<void>;
}

export function ItemFormModal({
  open,
  itemToEdit,
  initialTitle = '',
  onClose,
  onSaved,
}: ItemFormModalProps) {
  const { spaceId, services } = useContainer();
  const [type, setType] = useState<MediaType>('movie');
  const [title, setTitle] = useState('');
  const [year, setYear] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [overview, setOverview] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (itemToEdit) {
      setType(itemToEdit.type);
      setTitle(itemToEdit.title);
      setYear(itemToEdit.year ? String(itemToEdit.year) : '');
      setPosterUrl(itemToEdit.posterUrl ?? '');
      setOverview(itemToEdit.overview ?? '');
      setNotes(itemToEdit.notes ?? '');
    } else {
      setType('movie');
      setTitle(initialTitle);
      setYear('');
      setPosterUrl('');
      setOverview('');
      setNotes('');
    }
  }, [open, itemToEdit, initialTitle]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!spaceId || !services) return;
    setError(null);
    setSubmitting(true);

    try {
      const parsedYear = year.trim() ? Number.parseInt(year.trim(), 10) : null;
      if (itemToEdit) {
        await services.editItem.execute(spaceId, {
          id: itemToEdit.id,
          type,
          title,
          year: parsedYear,
          posterUrl: posterUrl.trim() || null,
          overview: overview.trim() || null,
          notes: notes.trim() || null,
        });
      } else {
        await services.addManualItem.execute(spaceId, {
          type,
          title,
          year: parsedYear,
          posterUrl: posterUrl.trim() || null,
          overview: overview.trim() || null,
          notes: notes.trim() || null,
        });
      }
      await onSaved();
      onClose();
    } catch (err) {
      if (err instanceof DuplicateItemError) {
        setError('Este título ya está en tu lista.');
      } else if (err instanceof DomainError) {
        setError(err.message);
      } else {
        setError('No se pudo guardar el título.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={itemToEdit ? 'Editar título' : 'Añadir manualmente'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium" htmlFor="item-type">
              Tipo
            </label>
            <select
              id="item-type"
              value={type}
              onChange={(e) => setType(e.target.value as MediaType)}
              className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent px-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900"
            >
              <option value="movie">Película</option>
              <option value="tv">Serie</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium" htmlFor="item-year">
              Año
            </label>
            <input
              id="item-year"
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Ej. 2024"
              className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent px-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium" htmlFor="item-title">
            Título
          </label>
          <input
            id="item-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nombre de la película o serie"
            className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent px-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium" htmlFor="item-poster">
            URL del póster (opcional, https)
          </label>
          <input
            id="item-poster"
            type="url"
            value={posterUrl}
            onChange={(e) => setPosterUrl(e.target.value)}
            placeholder="https://..."
            className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent px-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium" htmlFor="item-notes">
            Notas (opcional)
          </label>
          <textarea
            id="item-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Recomendada por..."
            className="w-full rounded-lg border border-neutral-200 bg-transparent p-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
