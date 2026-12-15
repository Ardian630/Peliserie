import { SpaceId } from '../../domain/value-objects/space-id';

export type Unsubscribe = () => void;

export interface ChangeNotifier {
  notifyChanged(spaceId: SpaceId): Promise<void>;
  subscribe(spaceId: SpaceId, onChange: () => void): Unsubscribe;
}
