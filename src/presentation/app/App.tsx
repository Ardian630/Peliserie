import { Check, Copy, Download, Film, LogOut, Upload } from 'lucide-react';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { IconButton } from '../components/IconButton';
import { AuthPage } from '../features/auth/AuthPage';
import { OnboardingPage } from '../features/onboarding/OnboardingPage';
import { WatchlistPage } from '../features/watchlist/WatchlistPage';
import { AppServices, ContainerProvider, useContainer } from './providers/ContainerProvider';

interface AppProps {
  readonly services: AppServices;
}

function JoinSpaceRoute() {
  const { spaceId } = useParams<{ spaceId: string }>();
  const { user, joinSpace } = useContainer();

  useEffect(() => {
    if (spaceId && user) {
      void joinSpace(spaceId).catch(() => {
        // Invalid spaceId in URL; OnboardingPage will let the user retry.
      });
    }
  }, [spaceId, user, joinSpace]);

  if (!user) {
    return <AuthPage />;
  }

  return <Navigate to="/" replace />;
}

function WorkspaceShell() {
  const { user, authLoading, spaceId, profileName, services, signOut } = useContainer();
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-50 text-sm text-neutral-500 dark:bg-neutral-950 dark:text-neutral-400">
        Cargando sesión...
      </main>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  if (!spaceId || !profileName) {
    return <OnboardingPage />;
  }

  const inviteUrl = `${window.location.origin}${window.location.pathname}#/join/${spaceId}`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in some contexts.
    }
  };

  const handleExport = async () => {
    const json = await services.exportItems.execute(spaceId);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'peliserie-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    await services.importItems.execute(spaceId, text);
    event.target.value = '';
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
      <header className="border-b border-neutral-200 bg-white/80 backdrop-blur-xs dark:border-neutral-800 dark:bg-neutral-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Film className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h1 className="text-lg font-semibold tracking-tight">Peliserie</h1>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 text-sm text-neutral-500 dark:text-neutral-400">
              {profileName}
            </span>
            <IconButton label="Exportar respaldo JSON" onClick={handleExport}>
              <Download className="h-4 w-4" />
            </IconButton>
            <IconButton
              label="Importar respaldo JSON"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
            </IconButton>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <IconButton label="Copiar enlace de invitación" onClick={handleCopyInvite}>
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            </IconButton>
            <IconButton label="Cerrar sesión" onClick={signOut}>
              <LogOut className="h-4 w-4" />
            </IconButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <WatchlistPage />
      </main>

      <footer className="border-t border-neutral-200 py-6 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
        Datos del catálogo proporcionados por{' '}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-neutral-900 dark:hover:text-neutral-100"
        >
          TMDB
        </a>
        .
      </footer>
    </div>
  );
}

export function App({ services }: AppProps) {
  return (
    <ContainerProvider services={services}>
      <HashRouter>
        <Routes>
          <Route path="/join/:spaceId" element={<JoinSpaceRoute />} />
          <Route path="*" element={<WorkspaceShell />} />
        </Routes>
      </HashRouter>
    </ContainerProvider>
  );
}
