import { Film, Lock, Mail, User } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Button } from '../../components/Button';
import { useContainer } from '../../app/providers/ContainerProvider';

export function AuthPage() {
  const { services } = useContainer();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      if (mode === 'signin') {
        await services.auth.signIn(email.trim(), password);
      } else {
        await services.auth.signUp(email.trim(), password, displayName.trim());
        setInfo('Cuenta creada. Si Supabase requiere confirmación, revisa tu correo.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de autenticación.');
    } finally {
      setLoading(false);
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
              {mode === 'signin' ? 'Inicia sesión en tu cuenta' : 'Crea tu cuenta'}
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

        {info ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            {info}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' ? (
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="auth-name">
                Tu nombre
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ej. Ana"
                  className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent pr-3 pl-9 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
                />
              </div>
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="auth-email">
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent pr-3 pl-9 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium" htmlFor="auth-password">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="h-11 w-full rounded-lg border border-neutral-200 bg-transparent pr-3 pl-9 text-sm focus:border-indigo-600 focus:outline-none dark:border-neutral-800"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading
              ? 'Cargando...'
              : mode === 'signin'
                ? 'Iniciar sesión'
                : 'Crear cuenta'}
          </Button>
        </form>

        <div className="border-t border-neutral-200 pt-4 text-center text-sm dark:border-neutral-800">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin');
              setError(null);
              setInfo(null);
            }}
            className="text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {mode === 'signin'
              ? '¿No tienes cuenta? Regístrate'
              : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </main>
  );
}
