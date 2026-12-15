import { createProfile, Profile } from '../../domain/entities/profile';
import { ProfileStorage } from '../ports/profile-storage';

export class SetProfileName {
  constructor(private readonly storage: ProfileStorage) {}

  execute(name: string): Profile {
    const profile = createProfile(name);
    this.storage.setProfile(profile);
    return profile;
  }
}
