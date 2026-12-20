import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, ChevronRight, Flame, Gamepad2, Medal, Search, ShieldCheck, Trophy, Zap } from 'lucide-react';
import QuizGame from '../games/QuizGame';
import MatchGame from '../games/MatchGame';
import HuntGame from '../games/HuntGame';
import SortGame from '../games/SortGame';
import { ARCADE_ACHIEVEMENTS, useArcade, type ArcadeGameId } from './store';

// --- Mini Games Arcade hub: game picker, streak & best-score dashboard ---

type ArcadeView = 'home' | ArcadeGameId;

interface ArcadeProps {
  soundEnabled: boolean;
  playSound: (name: 'click' | 'success' | 'error' | 'complete' | 'think', enabled: boolean) => void;
  onUnlockAchievement: (id: string) => void; // reuse App-level achievement toast (no-op for unknown ids)
}

const GAMES: { id: ArcadeGameId; title: string; desc: string; emoji: string; icon: React.ElementType; minutes: string }[] = [
  { id: 'quiz', title: 'ক্রপ কুইকফায়ার', desc: '৬০ সেকেন্ডের দ্রুত জ্ঞান-স্প্রিন্ট — রোগ, পোকা ও IPM প্রশ্নে।', emoji: '🌾⚡', icon: Zap, minutes: '১ মিনিট' },
  { id: 'match', title: 'লক্ষণ-কারণ মিলান', desc: 'কার্ড মেমোরি গেমে রোগের লক্ষণকে তার কারণের সাথে জোড়া দিন।', emoji: '🧠🍂', icon: Brain, minutes: '২ মিনিট' },
  { id: 'hunt', title: 'মাঠ অনুসন্ধান', desc: 'শব্দ-খোঁজা শব্দমালায় BLB, IPM, ETL-এর মতো গোপন শব্দ স্কাউট করুন।', emoji: '🔍🌱', icon: Search, minutes: '২ মিনিট' },
  { id: 'sort', title: 'আইপিএম সর্টার', desc: 'দমন পদ্ধতিগুলো সাংস্কৃতিক/জৈবিক/রাসায়নিক খাতায় ভাগ করুন।', emoji: '🛡️🚜', icon: ShieldCheck, minutes: '১.৫ মিনিট' },
];

export default function Arcade({ soundEnabled, playSound, onUnlockAchievement }: ArcadeProps) {
  const [view, setView] = useState<ArcadeView>('home');
  const { state, recordGameResult } = useArcade();

  const handleFinish = (game: ArcadeGameId, score: number): string[] => {
    const unlocked = recordGameResult(game, score);
    // Surface arcade achievements through the existing App toast system
    unlocked.forEach((id) => onUnlockAchievement(id));
    return unlocked;
  };

  const goHome = () => {
    playSound('click', soundEnabled);
    setView('home');
  };

  if (view === 'quiz')
    return <Shell onBack={goHome} title="ক্রপ কুইকফায়ার"><QuizGame soundEnabled={soundEnabled} playSound={playSound} bestScore={state.bestScores.quiz ?? 0} onFinish={handleFinish} /></Shell>;
  if (view === 'match')
    return <Shell onBack={goHome} title="লক্ষণ-কারণ মিলান"><MatchGame soundEnabled={soundEnabled} playSound={playSound} bestScore={state.bestScores.match ?? 0} onFinish={handleFinish} /></Shell>;
  if (view === 'hunt')
    return <Shell onBack={goHome} title="মাঠ অনুসন্ধান"><HuntGame soundEnabled={soundEnabled} playSound={playSound} bestScore={state.bestScores.hunt ?? 0} onFinish={handleFinish} /></Shell>;
  if (view === 'sort')
    return <Shell onBack={goHome} title="আইপিএম সর্টার"><SortGame soundEnabled={soundEnabled} playSound={playSound} bestScore={state.bestScores.sort ?? 0} onFinish={handleFinish} /></Shell>;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-3 bg-yellow-500/15 border border-yellow-500/40 rounded-2xl px-6 py-3 mb-3">
          <Gamepad2 className="w-8 h-8 text-yellow-400" />
          <h2 className="text-2xl sm:text-3xl font-black text-yellow-400">মিনি-গেম আর্কেড</h2>
        </div>
        <p className="text-white/70 max-w-xl mx-auto text-sm sm:text-base">
          ছোট কিন্তু শিক্ষণীয় খেলা — প্রতিদিন খেলুন, streak ধরে রাখুন এবং কৃষি জ্ঞানে দক্ষ হয়ে উঠুন!
        </p>
      </div>

      {/* Engagement dashboard */}
      <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto mb-8">
        <div className="bg-green-900/60 border border-orange-500/40 rounded-2xl p-4 text-center">
          <Flame className={`w-7 h-7 mx-auto mb-1 ${state.streak > 0 ? 'text-orange-400' : 'text-white/30'}`} />
          <div className="text-2xl font-black text-white">{state.streak}</div>
          <div className="text-[11px] text-white/60 font-bold uppercase tracking-wide">দিনের Streak</div>
        </div>
        <div className="bg-green-900/60 border border-yellow-500/40 rounded-2xl p-4 text-center">
          <Trophy className="w-7 h-7 mx-auto mb-1 text-yellow-400" />
          <div className="text-2xl font-black text-white">{Object.values(state.bestScores).reduce((a, b) => a + (b ?? 0), 0)}</div>
          <div className="text-[11px] text-white/60 font-bold uppercase tracking-wide">মোট সেরা স্কোর</div>
        </div>
        <div className="bg-green-900/60 border border-purple-500/40 rounded-2xl p-4 text-center">
          <Medal className="w-7 h-7 mx-auto mb-1 text-purple-400" />
          <div className="text-2xl font-black text-white">{state.unlocked.length}/{ARCADE_ACHIEVEMENTS.length}</div>
          <div className="text-[11px] text-white/60 font-bold uppercase tracking-wide">আর্কেড অর্জন</div>
        </div>
      </div>

      {/* Game cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
        {GAMES.map((g, idx) => {
          const played = state.playedGames.includes(g.id);
          const best = state.bestScores[g.id];
          return (
            <motion.button
              key={g.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              onClick={() => { playSound('click', soundEnabled); setView(g.id); }}
              className="text-left bg-gradient-to-br from-green-800/80 to-green-900/80 border border-yellow-500/25 hover:border-yellow-400/70 rounded-3xl p-5 group transition-all hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(250,204,21,0.15)]"
            >
              <div className="flex items-start justify-between">
                <div className="text-4xl">{g.emoji}</div>
                <ChevronRight className="w-6 h-6 text-yellow-500/50 group-hover:text-yellow-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-black text-lg text-white mt-3 flex items-center gap-2">
                <g.icon className="w-5 h-5 text-yellow-400" /> {g.title}
              </h3>
              <p className="text-white/60 text-sm mt-1 leading-snug">{g.desc}</p>
              <div className="flex items-center gap-3 mt-3 text-xs font-bold">
                <span className="bg-black/25 text-white/70 rounded-full px-2.5 py-1">⏱ {g.minutes}</span>
                {played && best !== undefined && (
                  <span className="text-yellow-400 flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> সেরা: {best}</span>
                )}
                {!played && <span className="text-emerald-400/80">✖ এখনো খেলেননি</span>}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Achievements strip */}
      <div className="max-w-3xl mx-auto mt-10">
        <h4 className="font-black text-yellow-400 mb-3 flex items-center gap-2"><Medal className="w-5 h-5" /> আর্কেড অর্জনসমূহ</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ARCADE_ACHIEVEMENTS.map((a) => {
            const got = state.unlocked.includes(a.id);
            return (
              <div
                key={a.id}
                title={a.description}
                className={`rounded-xl border p-3 text-xs font-bold transition-colors ${
                  got ? 'bg-yellow-500/15 border-yellow-500/50 text-yellow-300' : 'bg-green-950/50 border-white/10 text-white/40'
                }`}
              >
                <div className="text-lg mb-1">{got ? '🏅' : '🔒'}</div>
                {a.title}
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function Shell({ onBack, title, children }: { onBack: () => void; title: string; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-5xl mx-auto">
        <div className="flex items-center gap-3 px-4 pt-6">
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-xl bg-green-800 border border-yellow-500/30 text-yellow-400 font-bold text-sm hover:bg-green-700 active:scale-95 transition-all"
          >
            ← আর্কেডে ফিরুন
          </button>
          <span className="font-black text-white/80">{title}</span>
        </div>
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
