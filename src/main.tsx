import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createContainer, createOnboardingContainer } from './composition/container';
import { App } from './presentation/app/App';
import './presentation/styles/index.css';

const onboarding = createOnboardingContainer();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App onboarding={onboarding} createAppServices={createContainer} />
  </StrictMode>,
);
