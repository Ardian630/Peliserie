import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1),
  VITE_TMDB_API_KEY: z.string().optional().default(''),
});

export interface AppEnv {
  readonly supabaseUrl: string;
  readonly supabaseAnonKey: string;
  readonly tmdbApiKey: string;
}

export function loadEnv(): AppEnv {
  const parsed = envSchema.parse(import.meta.env);
  return {
    supabaseUrl: parsed.VITE_SUPABASE_URL,
    supabaseAnonKey: parsed.VITE_SUPABASE_ANON_KEY,
    tmdbApiKey: parsed.VITE_TMDB_API_KEY,
  };
}
