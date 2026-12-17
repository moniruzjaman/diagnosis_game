import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { GuideShell } from './user-guide';
import './index.css';

if (window.location.protocol === 'https:' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      console.error('Service worker registration failed:', error);
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuideShell>
      <App />
    </GuideShell>
  </StrictMode>,
);
