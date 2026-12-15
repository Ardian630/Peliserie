import { Profile } from '../../domain/entities/profile';

export interface ProfileStorage {
  getProfile(): Profile | null;
  setProfile(profile: Profile): void;
}
