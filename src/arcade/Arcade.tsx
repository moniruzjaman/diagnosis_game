import { lazy, Suspense, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-m';
import { Brain, ChevronRight, Flame, Gamepad2, Medal, Search, ShieldCheck, Trophy, Zap } from 'lucide-react';
import { ARCADE_ACHIEVEMENTS, useArcade, type ArcadeGameId } from './store';

// Load each mini-game only when it is selected. The Home tab stays lightweight.
const QuizGame = lazy(() => import('../games/QuizGame'));
const MatchGame = lazy(() => import('../games/MatchGame'));
const HuntGame = lazy(() => import('../games/HuntGame'));
const SortGame = lazy(() => import('../games/SortGame'));

interface ArcadeProps {
  soundEnabled: boolean;
  playSound: (name: 'click' | 'success' | 'error' | 'complete' | 'think', enabled: boolean) => void;
  onUnlockAchievement: (id: string) => void;
}

const GAMES: { id: ArcadeGameId; title: string; desc: string; emoji: string; icon: React.ElementType; minutes: string }[] = [
  { id: 'quiz', title: 'ক্রপ কুইকফায়ার', desc: '৬০ সেকেন্ডে রোগ, পোকা ও IPM জ্ঞান যাচাই।', emoji: '🌾⚡', icon: Zap, minutes: '১ মিনিট' },
  { id: 'match', title: 'লক্ষণ-কারণ মিলান', desc: 'লক্ষণ ও সম্ভাব্য কারণ জোড়া দিন।', emoji: '🧠🍂', icon: Brain, minutes: '২ মিনিট' },
  { id: 'hunt', title: 'মাঠ অনুসন্ধান', desc: 'মাঠের জালে কৃষির গুরুত্বপূর্ণ শব্দ খুঁজুন।', emoji: '🔍🌱', icon: Search, minutes: '২ মিনিট' },
  { id: 'sort', title: 'আইপিএম সর্টার', desc: 'সঠিক বালাই ব্যবস্থাপনা পদ্ধতি বাছাই করুন।', emoji: '🛡️🚜', icon: ShieldCheck, minutes: '১.৫ মিনিট' },
];

export default function Arcade({ soundEnabled, playSound, onUnlockAchievement }: ArcadeProps) {
  const [view, setView] = useState<'home' | ArcadeGameId>('home');
  const { state, recordGameResult } = useArcade();

  const handleFinish = (game: ArcadeGameId, score: number): string[] => {
    const unlocked = recordGameResult(game, score);
    unlocked.forEach(onUnlockAchievement);
    return unlocked;
  };
  const goHome = () => { playSound('click', soundEnabled); setView('home'); };

  if (view !== 'home') {
    const title = GAMES.find((game) => game.id === view)?.title ?? 'মিনি-গেম';
    const common = { soundEnabled, playSound, bestScore: state.bestScores[view] ?? 0, onFinish: handleFinish };
    return (
      <Shell onBack={goHome} title={title}>
        <Suspense fallback={<div className="mx-auto max-w-xl px-4 py-12 text-center text-yellow-200" role="status">গেম প্রস্তুত হচ্ছে…</div>}>
          {view === 'quiz' && <QuizGame {...common} />}
          {view === 'match' && <MatchGame {...common} />}
          {view === 'hunt' && <HuntGame {...common} />}
          {view === 'sort' && <SortGame {...common} />}
        </Suspense>
      </Shell>
    );
  }

  const playedCount = state.playedGames.length;
  return (
    <section aria-labelledby="mini-games-title" className="rounded-3xl border border-yellow-400/25 bg-green-950/55 p-4 shadow-lg sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-xl bg-yellow-400/15 p-2 text-yellow-300"><Gamepad2 className="h-5 w-5" /></span>
          <div>
            <h2 id="mini-games-title" className="text-lg font-black text-white sm:text-xl">দ্রুত অনুশীলন · ৪টি মিনি-গেম</h2>
            <p className="text-xs text-white/55">হোম থেকেই সরাসরি খেলুন — কোনো আলাদা আর্কেড পেজ নয়।</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-white/65">
          <span className="inline-flex items-center gap-1"><Flame className="h-4 w-4 text-orange-400" /> {state.streak} দিন</span>
          <span className="inline-flex items-center gap-1"><Trophy className="h-4 w-4 text-yellow-400" /> {playedCount}/4</span>
          <span className="inline-flex items-center gap-1"><Medal className="h-4 w-4 text-purple-300" /> {state.unlocked.length}/{ARCADE_ACHIEVEMENTS.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {GAMES.map((game) => {
          const played = state.playedGames.includes(game.id);
          const best = state.bestScores[game.id];
          return (
            <motion.button
              key={game.id}
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => { playSound('click', soundEnabled); setView(game.id); }}
              className="group flex min-h-36 flex-col rounded-2xl border border-yellow-400/20 bg-gradient-to-br from-green-800/90 to-green-900/90 p-4 text-left transition hover:-translate-y-0.5 hover:border-yellow-300/70 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
              aria-label={`খেলুন: ${game.title}`}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-3xl" aria-hidden="true">{game.emoji}</span>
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
