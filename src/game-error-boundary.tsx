/**
 * src/game-error-boundary.tsx — recovery UI for a mini-game that fails to load.
 *
 * Until now a failed dynamic import (flaky network, or a browser tab cached
 * from an earlier deployment whose chunk hashes no longer exist) left the app
 * stuck on the "গেম প্রস্তুত হচ্ছে…" screen or crashed to a blank page, which
 * players read as "the game never opens". This boundary catches those errors
 * and offers an instant recovery path instead.
 *
 * "Try again" is failure-aware: browsers cache a failed module fetch as a
 * permanent failure for the life of the page, so for chunk errors it reloads
 * (the open game is remembered in sessionStorage / the URL and reopens
 * automatically), while render errors are retried in place with rebuilt lazy
 * components.
 */
import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { loadLanguage, type AppLanguage } from './i18n';

interface GameErrorBoundaryProps {
  /** Short label of the game that failed (shown in the message). */
  label: string;
  /** Called when the player taps "Try again" for a non-chunk (render) error —
   *  the parent must rebuild its lazy() components so the import is genuinely
   *  re-attempted. */
  onRetry?: () => void;
  children: React.ReactNode;
}

interface GameErrorBoundaryState {
  error: Error | null;
  attempt: number;
}

const COPY = {
  bn: {
    title: 'গেমটি খোলা যায়নি',
    detail: 'সংযোগ বিচ্ছিন্ন হয়েছে বা অ্যাপের নতুন সংস্করণ এসেছে। এক ট্যাপে আবার চেষ্টা করুন — খেলার কোনো অগ্রগতি হারাবে না।',
    retry: 'আবার চেষ্টা করুন',
  },
  en: {
    title: 'Could not open the game',
    detail: 'The connection dropped or a new version was published. Try again — your progress stays saved on this device.',
    retry: 'Try again',
  },
} as const;

// Vite/browser phrasings for a failed dynamic import (chunk) load.
const CHUNK_ERROR_RE = /dynamically imported module|importing a module script failed|module script failed|error loading dynamically|vite:preloadError|fetch.*chunk/i;

export class GameErrorBoundary extends React.Component<GameErrorBoundaryProps, GameErrorBoundaryState> {
  state: GameErrorBoundaryState = { error: null, attempt: 0 };

  static getDerivedStateFromError(error: Error): Partial<GameErrorBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error): void {
    // Chunk failures are expected after a redeploy on a long-lived tab; log
    // quietly so genuine code bugs still surface in the console.
    console.error('[KrishiAI] game chunk failed to load:', error?.message);
  }

  private handleRetry = (): void => {
    const message = this.state.error?.message ?? '';
    if (CHUNK_ERROR_RE.test(message)) {
      // Browsers cache a failed module fetch as a permanent failure for the
      // life of the page, so re-importing in place can never succeed — reload
      // (the open game is remembered and reopens automatically).
      window.location.reload();
      return;
    }
    // Render-time failure: remount the children and let the parent rebuild
    // its lazy components so the import is genuinely re-attempted.
    this.props.onRetry?.();
    this.setState((prev) => ({ error: null, attempt: prev.attempt + 1 }));
  };

  render(): React.ReactNode {
    const { error, attempt } = this.state;
    if (!error) {
      return <React.Fragment key={attempt}>{this.props.children}</React.Fragment>;
    }

    let language: AppLanguage = 'bn';
    try {
      language = loadLanguage();
    } catch {
      /* fall back to Bengali */
    }
    const copy = COPY[language];

    return (
      <div className="mx-auto my-10 max-w-xl rounded-3xl border border-yellow-400/30 bg-green-900/70 p-8 text-center shadow-lg" role="alert">
        <div className="mx-auto mb-4 w-fit rounded-2xl bg-yellow-400/15 p-3 text-yellow-300">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-black text-white">
          {this.props.label} — {copy.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-white/70">{copy.detail}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-black text-green-950 transition hover:bg-yellow-300 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> {copy.retry}
          </button>
        </div>
      </div>
    );
  }
}
