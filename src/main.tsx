import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { GuideShell } from './user-guide';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuideShell>
      <App />
    </GuideShell>
  </StrictMode>,
);
