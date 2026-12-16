import { SupabaseClient, User } from '@supabase/supabase-js';
import { AuthGateway, AuthUser } from '../../application/ports/auth-gateway';

function mapUser(user: User): AuthUser {
  const metadata = user.user_metadata as { display_name?: unknown } | undefined;
  const rawName = typeof metadata?.display_name === 'string' ? metadata.display_name.trim() : '';
  const fallback = user.email?.split('@')[0] ?? 'Usuario';
  return {
    id: user.id,
    email: user.email ?? '',
    displayName: rawName || fallback,
  };
}

export class SupabaseAuthGateway implements AuthGateway {
  constructor(private readonly client: SupabaseClient) {}

  async getSession(): Promise<AuthUser | null> {
    const { data, error } = await this.client.auth.getSession();
    if (error || !data.session?.user) {
      return null;
    }
    return mapUser(data.session.user);
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message ?? 'No se pudo iniciar sesión.');
    }
    return mapUser(data.user);
  }

  async signUp(email: string, password: string, displayName: string): Promise<AuthUser> {
    const { data, error } = await this.client.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName.trim() },
      },
    });
    if (error || !data.user) {
      throw new Error(error?.message ?? 'No se pudo crear la cuenta.');
    }
    return mapUser(data.user);
  }

  async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void): () => void {
    const {
      data: { subscription },
    } = this.client.auth.onAuthStateChange((_event, session) => {
      callback(session?.user ? mapUser(session.user) : null);
    });
    return () => subscription.unsubscribe();
  }
}
