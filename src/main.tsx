import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createContainer } from './composition/container';
import { App } from './presentation/app/App';
import './presentation/styles/index.css';

const services = createContainer();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App services={services} />
  </StrictMode>,
);
