import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SpeedInsights } from '@vercel/speed-insights/react';
import App from './App';
import { GuideShell } from './user-guide';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuideShell>
      <App />
    </GuideShell>
    <SpeedInsights />
  </StrictMode>,
);
