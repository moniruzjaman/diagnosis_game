import { StrictMode } from 'react';
import { LazyMotion } from 'motion/react';
import { createRoot } from 'react-dom/client';
import { SpeedInsights } from '@vercel/speed-insights/react';
import App from './App';
import { GuideShell } from './user-guide';
import './index.css';

if (window.location.protocol === 'https:' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, {
        scope: import.meta.env.BASE_URL,
        updateViaCache: 'none',
      })
      .then((registration) => registration.update())
      .catch((error: unknown) => {
        console.error('Service worker registration failed:', error);
      });
  });
}

const loadMotionFeatures = () => import('./motion-features').then((module) => module.default);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={loadMotionFeatures}>
      <GuideShell>
        <App />
      </GuideShell>
    </LazyMotion>
    <SpeedInsights />
  </StrictMode>,
);
