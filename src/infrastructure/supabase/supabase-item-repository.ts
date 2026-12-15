import { SupabaseClient } from '@supabase/supabase-js';
import { ItemRepository } from '../../application/ports/item-repository';
import { Item } from '../../domain/entities/item';
import { SpaceId } from '../../domain/value-objects/space-id';
import { toDomainItem, toSupabaseRow } from './item-row-mapper';

export class SupabaseItemRepository implements ItemRepository {
  constructor(private readonly client: SupabaseClient) {}

  async listBySpace(spaceId: SpaceId): Promise<readonly Item[]> {
    const { data, error } = await this.client
      .from('items')
      .select('*')
      .eq('space_id', spaceId)
      .order('added_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to list items: ${error.message}`);
    }

    return (data ?? []).map(toDomainItem);
  }

  async findById(spaceId: SpaceId, id: string): Promise<Item | null> {
    const { data, error } = await this.client
      .from('items')
      .select('*')
      .eq('space_id', spaceId)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to find item: ${error.message}`);
    }

    return data ? toDomainItem(data) : null;
  }

  async save(item: Item): Promise<void> {
    const row = toSupabaseRow(item);
    const { error } = await this.client.from('items').upsert(row, { onConflict: 'id' });

    if (error) {
      throw new Error(`Failed to save item: ${error.message}`);
    }
  }

  async delete(spaceId: SpaceId, id: string): Promise<void> {
    const { error } = await this.client
      .from('items')
      .delete()
      .eq('space_id', spaceId)
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete item: ${error.message}`);
    }
  }
}
