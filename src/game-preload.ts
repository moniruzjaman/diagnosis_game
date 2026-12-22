/**
 * src/game-preload.ts — warm every lazy mini-game chunk after first paint.
 *
 * Why: all seven mini-games are code-split and only fetched at the moment a
 * player clicks them, so the first tap shows the "গেম প্রস্তুত হচ্ছে…" screen
 * while the chunk downloads (the three 3D games also pull a ~140 KB gzipped
 * three.js chunk). On slow rural connections that wait is long enough that
 * players think the game never opens.
 *
 * This module imports the very same dynamic-import specifiers the lazy()
 * components use, so Vite resolves them to the same hashed chunk URLs and the
 * browser caches them once. When the player later clicks a game card, the
 * module map already has the chunk and the game mounts instantly.
 *
 * Failure is always swallowed: prefetching must never break the app.
 */

// The four quick arcade games — tiny chunks (~2 KB each gzipped), warmed first.
const QUICK_GAME_LOADERS: Array<() => Promise<unknown>> = [
  () => import('./games/QuizGame'),
  () => import('./games/MatchGame'),
  () => import('./games/HuntGame'),
  () => import('./games/SortGame'),
];

// The three 3D games — heavier chunks that share the big three.js vendor
// module. Warmed in a second idle slot so the first paint is never blocked.
const GAME_3D_LOADERS: Array<() => Promise<unknown>> = [
  () => import('./games3d/FieldSnake3D'),
  () => import('./games3d/DiseaseTriangle3D'),
  () => import('./games3d/BrokenParts3D'),
];

const loadAll = (loaders: Array<() => Promise<unknown>>): void => {
  loaders.forEach((load) => {
    load().catch(() => {
      /* offline or stale shell — the click-time import will surface a proper
         retry UI through GameErrorBoundary if it still matters then */
    });
  });
};

const scheduleIdle = (callback: () => void, timeout = 2500): void => {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
  if (typeof ric === 'function') {
    ric(callback, { timeout });
    return;
  }
  window.setTimeout(callback, 1200);
};

/**
 * Kick off chunk warming. Called once from main.tsx after the app renders.
 * Respects Data Saver for the heavy 3D chunks; the four arcade games are so
 * small they are warmed regardless.
 */
export function preloadMiniGames(): void {
  if (typeof window === 'undefined') return;

  scheduleIdle(() => {
    loadAll(QUICK_GAME_LOADERS);

    // Skip the ~140 KB three.js warm-up when the user pays per byte.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    scheduleIdle(() => {
      loadAll(GAME_3D_LOADERS);
    }, 5000);
  });
}
