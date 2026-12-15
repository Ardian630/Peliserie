import { Film, Link2, Plus, User } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { DomainError } from '../../../domain/errors';
import { Button } from '../../components/Button';
import { useContainer } from '../../app/providers/ContainerProvider';

function extractSpaceIdFromInput(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/#\/join\/([A-Za-z0-9_-]+)/);
  if (match?.[1]) {
    return match[1];
  }
  return trimmed;
}

export function OnboardingPage() {
  const { spaceId, profileName, createSpace, joinSpace, setProfileName } = useContainer();
  const [nameInput, setNameInput] = useState(profileName ?? '');
  const [joinInput, setJoinInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSaveName = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      setProfileName(nameInput);
    } catch (err) {
      setError(err instanceof DomainError ? err.message : 'No se pudo guardar el nombre.');
    }
  };

  const handleCreateSpace = () => {
    setError(null);
    try {
      if (!profileName && nameInput.trim()) {
        setProfileName(nameInput);
      }
      createSpace();
    } catch (err) {
      setError(err instanceof DomainError ? err.message : 'No se pudo crear el espacio.');
    }
  };

  const handleJoinSpace = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      if (!profileName && nameInput.trim()) {
        setProfileName(nameInput);
      }
      joinSpace(extractSpaceIdFromInput(joinInput));
    } catch (err) {
      setError(
        err instanceof DomainError
          ? 'El código o enlace de espacio no es válido.'
          : 'No se pudo unir al espacio.',
      );
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Peliserie</h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Lista compartida de películas y series
            </p>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSaveName} className="space-y-3">
          <label className="block text-sm font-medium" htmlFor="profile-name">
            Tu nombre
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="profile-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Ej. Ana"
                className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent pr-3 pl-9 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800 dark:focus:border-indigo-400"
              />
            </div>
            {spaceId ? (
              <Button type="submit" variant="primary">
                Guardar
              </Button>
            ) : null}
          </div>
        </form>

        {!spaceId ? (
          <div className="space-y-4 border-t border-neutral-200 pt-4 dark:border-neutral-800">
            <Button type="button" className="w-full" onClick={handleCreateSpace}>
              <Plus className="h-4 w-4" />
              Crear espacio nuevo
            </Button>

            <form onSubmit={handleJoinSpace} className="space-y-2">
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
                    className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent pr-3 pl-9 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800 dark:focus:border-indigo-400"
                  />
                </div>
                <Button type="submit" variant="secondary">
                  Unirse
                </Button>
              </div>
            </form>
          </div>
        ) : null}
      </div>
    </main>
  );
}
