import { StrictMode } from 'react';
import { LazyMotion } from 'motion/react';
import { createRoot } from 'react-dom/client';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import { GuideShell } from './user-guide';
import { GameErrorBoundary } from './game-error-boundary';
import { preloadMiniGames } from './game-preload';
import './index.css';

// Stale-shell recovery: a tab (or service-worker-cached app shell) opened
// before a redeploy references chunk URLs that no longer exist, so every
// lazy mini-game import rejects and the player is stuck on the "গেম প্রস্তুত
// হচ্ছে…" screen. Vite fires `vite:preloadError` for exactly that case —
// reload once (guarded) so the browser picks up the fresh index.html and the
// games open instantly again. If it still fails, GameErrorBoundary takes over.
const PRELOAD_RELOAD_KEY = 'krishi-preload-reloaded';
window.addEventListener('vite:preloadError', (event) => {
  let alreadyReloaded = false;
  try {
    alreadyReloaded = window.sessionStorage.getItem(PRELOAD_RELOAD_KEY) === '1';
    if (!alreadyReloaded) window.sessionStorage.setItem(PRELOAD_RELOAD_KEY, '1');
  } catch {
    /* private mode — fall through and let the error boundary handle it */
  }
  if (alreadyReloaded) return; // never loop
  event.preventDefault();
  window.location.reload();
});
// The app has loaded its chunks and run fine for a while → clear the guard so
// a *future* stale shell (hours later, next deployment) can auto-recover once.
window.setTimeout(() => {
  try {
    window.sessionStorage.removeItem(PRELOAD_RELOAD_KEY);
  } catch {
    /* ignore */
  }
}, 15000);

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
    {/* Root safety net: any game (including the 3D mini-games) that fails to
        load or render reaches this boundary and gets the retry card instead
        of a blank page. Chunk errors reload smartly; the 3D routes survive a
        reload because each game has its own URL. */}
    <GameErrorBoundary label="Agri Wisdom">
      <LazyMotion features={loadMotionFeatures}>
        <GuideShell>
          <App />
        </GuideShell>
      </LazyMotion>
    </GameErrorBoundary>
    <SpeedInsights />
    <Analytics />
  </StrictMode>,
);

// Warm every mini-game chunk once the shell is interactive so clicking any
// game card starts the game instantly instead of showing the loading state.
preloadMiniGames();
