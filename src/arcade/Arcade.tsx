import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-m';
import { Brain, ChevronRight, Flame, Gamepad2, Medal, Search, ShieldCheck, Trophy, Zap } from 'lucide-react';
import { ARCADE_ACHIEVEMENTS, QUICK_GAME_IDS, useArcade, type ArcadeGameId } from './store';
import { GameErrorBoundary } from '../game-error-boundary';

interface ArcadeProps {
  soundEnabled: boolean;
  playSound: (name: 'click' | 'success' | 'error' | 'complete' | 'think', enabled: boolean) => void;
  onUnlockAchievement: (id: string) => void;
}

const GAMES: { id: ArcadeGameId; title: string; desc: string; emoji: string; icon: React.ElementType; minutes: string; stage: string }[] = [
  { id: 'hunt', title: 'মাঠ অনুসন্ধান', desc: 'প্রথমে মাঠের সূত্র, আলামত ও গুরুত্বপূর্ণ কৃষি বিষয় খুঁজে দেখুন।', emoji: '🔍🌱', icon: Search, minutes: '২ মিনিট', stage: '১ · পর্যবেক্ষণ' },
  { id: 'match', title: 'লক্ষণ-কারণ মিলান', desc: 'দেখা আলামতকে সম্ভাব্য রোগ, পোকা বা কারণের সঙ্গে মেলান।', emoji: '🧠🍂', icon: Brain, minutes: '২ মিনিট', stage: '২ · বিশ্লেষণ' },
  { id: 'quiz', title: 'ক্রপ কুইকফায়ার', desc: 'পর্যবেক্ষণ ও নির্ণয়ের জ্ঞান দ্রুত যাচাই করুন।', emoji: '🌾⚡', icon: Zap, minutes: '১ মিনিট', stage: '৩ · জ্ঞান যাচাই' },
  { id: 'sort', title: 'আইপিএম সর্টার', desc: 'সবশেষে নিরাপদ ও সমন্বিত বালাই ব্যবস্থাপনার সিদ্ধান্ত নিন।', emoji: '🛡️🚜', icon: ShieldCheck, minutes: '১.৫ মিনিট', stage: '৪ · ব্যবস্থা' },
];

// The arcade games live inside the hub route (no URL of their own), so the
// open game is mirrored here. When a chunk fails and GameErrorBoundary
// reloads the page (the only way to clear the browser's cached module
// failure), this key reopens the same game automatically after the reload.
const ARCADE_VIEW_KEY = 'krishi-arcade-view-v1';

const readRestorableView = (): 'home' | ArcadeGameId => {
  try {
    const pending = window.sessionStorage.getItem(ARCADE_VIEW_KEY);
    if (pending && (QUICK_GAME_IDS as readonly string[]).includes(pending)) return pending as ArcadeGameId;
  } catch {
    /* private mode — start on the card grid */
  }
  return 'home';
};

export default function Arcade({ soundEnabled, playSound, onUnlockAchievement }: ArcadeProps) {
  // Restore the game that was open before a recovery reload, if any.
  const [view, setView] = useState<'home' | ArcadeGameId>(readRestorableView);
  const { state, recordGameResult } = useArcade();
  // WebMCP can launch quick games by stable registry id without coupling the
  // browser-agent bridge to this component's internal React state.
  useEffect(() => {
    const onExternalLaunch = (event: Event) => {
      const gameId = (event as CustomEvent<{ gameId?: string }>).detail?.gameId;
      const quickGame = GAMES.find((game) => game.id === gameId);
      if (quickGame) openGame(quickGame);
    };
    window.addEventListener('agriwisdom:launch-game', onExternalLaunch);
    return () => window.removeEventListener('agriwisdom:launch-game', onExternalLaunch);
  }, []);
  // Remount counter for the lazy games. React lazy caches a rejected dynamic
  // import on the lazy object forever, so after a failed load (flaky network,
  // stale shell) "Try again" must rebuild the lazy components — bumping this
  // counter creates fresh ones whose import() genuinely re-fetches.
  const [lazyAttempt, setLazyAttempt] = useState(0);
  const { QuizGame, MatchGame, HuntGame, SortGame } = useMemo(() => ({
    QuizGame: lazy(() => import('../games/QuizGame')),
    MatchGame: lazy(() => import('../games/MatchGame')),
    HuntGame: lazy(() => import('../games/HuntGame')),
    SortGame: lazy(() => import('../games/SortGame')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [lazyAttempt]);
  const handleLazyRetry = useCallback(() => setLazyAttempt((n) => n + 1), []);

  const handleFinish = (game: ArcadeGameId, score: number): string[] => {
    const unlocked = recordGameResult(game, score);
    unlocked.forEach(onUnlockAchievement);
    return unlocked;
  };
  // Takes the card object so the launch site reads `setView(game.id)` — the
  // source-level regression guard in check-game-anything.mjs asserts each
  // Home card launches exactly its own game.
  const openGame = (game: { id: ArcadeGameId }) => {
    playSound('click', soundEnabled);
    try { window.sessionStorage.setItem(ARCADE_VIEW_KEY, game.id); } catch { /* ignore */ }
    setView(game.id);
  };
  const goHome = () => {
    playSound('click', soundEnabled);
    try { window.sessionStorage.removeItem(ARCADE_VIEW_KEY); } catch { /* ignore */ }
    setView('home');
  };

  if (view !== 'home') {
    const title = GAMES.find((game) => game.id === view)?.title ?? 'মিনি-গেম';
    const common = { soundEnabled, playSound, bestScore: state.bestScores[view] ?? 0, onFinish: handleFinish };
    return (
      <Shell onBack={goHome} title={title}>
        {/* The chunks are warmed by game-preload.ts, so this Suspense resolves
            instantly; the boundary only shows up if loading actually fails
            (flaky network / stale shell after a redeploy). */}
        <GameErrorBoundary label={title} onRetry={handleLazyRetry}>
          <Suspense fallback={<div className="mx-auto max-w-xl px-4 py-12 text-center text-yellow-200" role="status">গেম প্রস্তুত হচ্ছে…</div>}>
            {view === 'quiz' && <QuizGame {...common} />}
            {view === 'match' && <MatchGame {...common} />}
            {view === 'hunt' && <HuntGame {...common} />}
            {view === 'sort' && <SortGame {...common} />}
          </Suspense>
        </GameErrorBoundary>
      </Shell>
    );
  }

  const playedCount = QUICK_GAME_IDS.filter((id) => state.playedGames.includes(id)).length;
  return (
    <section aria-labelledby="mini-games-title" className="rounded-3xl border border-yellow-400/25 bg-green-950/55 p-4 shadow-lg sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-yellow-400/15 p-2 text-yellow-300"><Gamepad2 className="h-5 w-5" /></span>
          <div>
            <h2 id="mini-games-title" className="text-lg font-black text-white sm:text-xl">দ্রুত অনুশীলন · ৪টি মিনি-গেম</h2>
            <p className="text-xs leading-5 text-white/55">একটি ছোট শেখার যাত্রা: মাঠে খুঁজুন → আলামত বুঝুন → জ্ঞান যাচাই করুন → IPM সিদ্ধান্ত নিন।</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-white/65">
          <span className="inline-flex items-center gap-1"><Flame className="h-4 w-4 text-orange-400" /> {state.streak} দিন</span>
          <span className="inline-flex items-center gap-1"><Trophy className="h-4 w-4 text-yellow-400" /> {playedCount}/4</span>
          <span className="inline-flex items-center gap-1"><Medal className="h-4 w-4 text-purple-300" /> {state.unlocked.length}/{ARCADE_ACHIEVEMENTS.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 xl:grid-cols-4">
        {GAMES.map((game) => {
          const played = state.playedGames.includes(game.id);
          const best = state.bestScores[game.id];
          return (
            <motion.button
              key={game.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => openGame(game)}
              className="group flex min-h-40 min-w-0 flex-col rounded-2xl border border-yellow-400/20 bg-gradient-to-br from-green-800/90 to-green-900/90 p-3 text-left transition hover:-translate-y-0.5 hover:border-yellow-300/70 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 sm:p-4"
              aria-label={`খেলুন: ${game.title}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-3xl" aria-hidden="true">{game.emoji}</span>
                <span className="max-w-[7rem] rounded-full border border-yellow-300/20 bg-yellow-300/10 px-1.5 py-1 text-center text-[9px] font-black leading-tight text-yellow-200 sm:px-2 sm:text-[10px]">{game.stage}</span>
                <ChevronRight className="h-5 w-5 text-yellow-400/60 transition group-hover:translate-x-1 group-hover:text-yellow-300" />
              </div>
              <h3 className="mt-2 flex items-center gap-2 text-sm font-black text-white"><game.icon className="h-4 w-4 shrink-0 text-yellow-300" />{game.title}</h3>
              <p className="mt-1 flex-1 text-xs leading-5 text-white/60">{game.desc}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="rounded-full bg-black/25 px-2 py-1 text-white/65">⏱ {game.minutes}</span>
                {played && <span className="text-yellow-300">সেরা: {best ?? 0}</span>}
                {!played && <span className="text-emerald-300/80">নতুন · খেলুন</span>}
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

function Shell({ onBack, title, children }: { onBack: () => void; title: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mx-auto max-w-5xl">
        <div className="flex items-center gap-3 px-1 pt-2">
          <button type="button" onClick={onBack} className="rounded-xl border border-yellow-500/30 bg-green-800 px-4 py-2 text-sm font-bold text-yellow-300 transition hover:bg-green-700">← হোমে ফিরুন</button>
          <span className="font-black text-white/80">{title}</span>
        </div>
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
