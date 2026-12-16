import { Film, Link2, LogOut, Plus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DomainError } from '../../../domain/errors';
import { useContainer } from '../../app/providers/ContainerProvider';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';

function extractSpaceIdFromInput(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/#\/join\/([A-Za-z0-9_-]+)/);
  if (match?.[1]) {
    return match[1];
  }
  return trimmed;
}

export function OnboardingPage() {
  const { user, createSpace, joinSpace, signOut } = useContainer();
  const [spaceName, setSpaceName] = useState('Nuestra lista');
  const [joinInput, setJoinInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCreateSpace = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await createSpace(spaceName);
    } catch (err) {
      setError(err instanceof DomainError ? err.message : 'No se pudo crear el espacio.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSpace = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await joinSpace(extractSpaceIdFromInput(joinInput));
    } catch (err) {
      setError(
        err instanceof DomainError
          ? 'El código o enlace de espacio no es válido.'
          : 'No se pudo unir al espacio.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Film className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Hola, {user?.displayName}</h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">
                Crea un espacio o únete a uno existente
              </p>
            </div>
          </div>
          <IconButton label="Cerrar sesión" onClick={signOut}>
            <LogOut className="h-4 w-4" />
          </IconButton>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleCreateSpace} className="space-y-3">
          <label className="block text-sm font-medium" htmlFor="space-name">
            Nombre del espacio nuevo
          </label>
          <input
            id="space-name"
            type="text"
            required
            value={spaceName}
            onChange={(e) => setSpaceName(e.target.value)}
            placeholder="Ej. Nuestra lista"
            className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent px-3 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
          />
          <Button type="submit" className="w-full" disabled={loading}>
            <Plus className="h-4 w-4" />
            Crear espacio nuevo
          </Button>
        </form>

        <form
          onSubmit={handleJoinSpace}
          className="space-y-2 border-t border-neutral-200 pt-4 dark:border-neutral-800"
        >
          <label
            className="block text-xs font-medium text-neutral-500 dark:text-neutral-400"
            htmlFor="join-space"
          >
            O únete con un enlace o código
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="join-space"
                type="text"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value)}
                placeholder="Pega el enlace de invitación"
                className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent pr-3 pl-9 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
              />
            </div>
            <Button type="submit" variant="secondary" disabled={loading}>
              Unirse
            </Button>
          </div>
        </form>
      </div>
    </main>
  );
}
