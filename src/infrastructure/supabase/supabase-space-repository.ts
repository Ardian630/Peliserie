import { SupabaseClient } from '@supabase/supabase-js';
import { SpaceRepository, SpaceSummary } from '../../application/ports/space-repository';
import { createSpaceId, SpaceId } from '../../domain/value-objects/space-id';

export class SupabaseSpaceRepository implements SpaceRepository {
  constructor(private readonly client: SupabaseClient) {}

  async listUserSpaces(userId: string): Promise<readonly SpaceSummary[]> {
    const { data, error } = await this.client
      .from('space_members')
      .select('space_id, spaces ( id, name )')
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to list spaces: ${error.message}`);
    }

    const result: SpaceSummary[] = [];
    for (const row of data ?? []) {
      const rawSpaces = (row as unknown as { spaces?: { id: string; name: string } | { id: string; name: string }[] | null }).spaces;
      const space = Array.isArray(rawSpaces) ? rawSpaces[0] : rawSpaces;
      if (space) {
        result.push({ id: createSpaceId(space.id), name: space.name });
      }
    }
    return result;
  }

  async createSpace(
    spaceId: SpaceId,
    name: string,
    userId: string,
    displayName: string,
  ): Promise<SpaceSummary> {
    const { error: spaceError } = await this.client
      .from('spaces')
      .insert({ id: spaceId, name, created_by: userId });

    if (spaceError) {
      throw new Error(`Failed to create space: ${spaceError.message}`);
    }

    const { error: memberError } = await this.client
      .from('space_members')
      .insert({ space_id: spaceId, user_id: userId, display_name: displayName });

    if (memberError) {
      throw new Error(`Failed to join created space: ${memberError.message}`);
    }

    return { id: spaceId, name };
  }

  async joinSpace(spaceId: SpaceId, userId: string, displayName: string): Promise<void> {
    const { error } = await this.client
      .from('space_members')
      .upsert(
        { space_id: spaceId, user_id: userId, display_name: displayName },
        { onConflict: 'space_id,user_id' },
      );

    if (error) {
      throw new Error(`Failed to join space: ${error.message}`);
    }
  }
}
