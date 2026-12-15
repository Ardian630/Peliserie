import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { SpaceId } from '../../domain/value-objects/space-id';

export function createSupabaseClient(
  url: string,
  anonKey: string,
  spaceId: SpaceId,
): SupabaseClient {
  return createClient(url, anonKey, {
    global: {
      headers: {
        'x-space-id': spaceId,
      },
    },
  });
}
