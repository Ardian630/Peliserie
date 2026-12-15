import { ProfileStorage } from '../../application/ports/profile-storage';
import { createProfile, Profile } from '../../domain/entities/profile';

const STORAGE_KEY = 'peliserie_profile_name';

export class LocalProfileStorage implements ProfileStorage {
  getProfile(): Profile | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return createProfile(raw);
    } catch {
      return null;
    }
  }

  setProfile(profile: Profile): void {
    localStorage.setItem(STORAGE_KEY, profile.name);
  }
}
