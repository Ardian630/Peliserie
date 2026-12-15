import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CreateSpace } from '../../application/use-cases/create-space';
import { JoinSpace } from '../../application/use-cases/join-space';
import { SetProfileName } from '../../application/use-cases/set-profile-name';
import {
  InMemoryProfileStorage,
  InMemorySpaceStorage,
  SequentialIdGenerator,
} from '../../testing/fakes';
import { App } from './App';
import { AppServices, OnboardingServices } from './providers/ContainerProvider';

function createTestOnboarding(): OnboardingServices {
  const spaceStorage = new InMemorySpaceStorage();
  const profileStorage = new InMemoryProfileStorage();
  const ids = new SequentialIdGenerator();
  return {
    spaceStorage,
    profileStorage,
    createSpace: new CreateSpace(spaceStorage, ids),
    joinSpace: new JoinSpace(spaceStorage),
    setProfileName: new SetProfileName(profileStorage),
  };
}

describe('App', () => {
  it('renders onboarding when no space or profile is configured', () => {
    render(
      <App
        onboarding={createTestOnboarding()}
        createAppServices={() => ({}) as AppServices}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Peliserie' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Crear espacio nuevo/i })).toBeInTheDocument();
  });
});
