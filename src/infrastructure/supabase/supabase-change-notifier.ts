import { SupabaseClient } from '@supabase/supabase-js';
import { ChangeNotifier, Unsubscribe } from '../../application/ports/change-notifier';
import { SpaceId } from '../../domain/value-objects/space-id';

const CHANNEL_EVENT = 'items-changed';

export class SupabaseChangeNotifier implements ChangeNotifier {
  constructor(private readonly client: SupabaseClient) {}

  async notifyChanged(spaceId: SpaceId): Promise<void> {
    const channel = this.client.channel(`space:${spaceId}`);
    await channel.send({
      type: 'broadcast',
      event: CHANNEL_EVENT,
      payload: {},
    });
    await this.client.removeChannel(channel);
  }

  subscribe(spaceId: SpaceId, onChange: () => void): Unsubscribe {
    const channel = this.client
      .channel(`space:${spaceId}`)
      .on('broadcast', { event: CHANNEL_EVENT }, () => {
        onChange();
      })
      .subscribe();

    return () => {
      void this.client.removeChannel(channel);
    };
  }
}
