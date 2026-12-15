import { SpaceId } from '../../domain/value-objects/space-id';
import { ChangeNotifier, Unsubscribe } from '../ports/change-notifier';

export class SubscribeToChanges {
  constructor(private readonly notifier: ChangeNotifier) {}

  execute(spaceId: SpaceId, onChange: () => void): Unsubscribe {
    return this.notifier.subscribe(spaceId, onChange);
  }
}
