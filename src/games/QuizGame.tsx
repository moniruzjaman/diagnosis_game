import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-m';
import { CheckCircle, RotateCcw, Timer, Trophy, X } from 'lucide-react';
import { QUIZ_QUESTIONS, buildPhotoQuestions } from '../arcade/data';
import type { PhotoQuizQuestion, QuizQuestion } from '../arcade/data';
import type { ArcadeGameId } from '../arcade/store';
import { SymptomIllustration } from '../arcade/symptom-art';
import { SymptomPhoto } from '../arcade/SymptomPhoto';

// --- Crop Quickfire: timed 60-second knowledge sprint (replayable daily for streaks) ---
// Visual edition: each round mixes text questions with (a) schematic
// illustrations for rice symptoms and (b) REAL handbook photographs asking
// "look at the picture — which cause group is this?" so the quiz trains the
// eye, not just recall.

const ROUND_SECONDS = 60;
const QUESTIONS_PER_ROUND = 10;
const PHOTO_QUESTIONS_PER_ROUND = 4;

interface QuizGameProps {
  soundEnabled: boolean;
  playSound: (name: 'click' | 'success' | 'error' | 'complete', enabled: boolean) => void;
  bestScore: number;
  onFinish: (game: ArcadeGameId, score: number) => string[];
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

type RoundQuestion =
  | { kind: 'text'; data: QuizQuestion }
  | { kind: 'photo'; data: PhotoQuizQuestion };

const buildRound = (): RoundQuestion[] => {
  const photos = buildPhotoQuestions(PHOTO_QUESTIONS_PER_ROUND);
  const texts = shuffle(QUIZ_QUESTIONS).slice(0, Math.max(1, QUESTIONS_PER_ROUND - photos.length));
  return shuffle([
    ...photos.map((p): RoundQuestion => ({ kind: 'photo', data: p })),
    ...texts.map((t): RoundQuestion => ({ kind: 'text', data: t })),
  ]);
};

export default function QuizGame({ soundEnabled, playSound, bestScore, onFinish }: QuizGameProps) {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [questions, setQuestions] = useState<RoundQuestion[]>(buildRound);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [selected, setSelected] = useState<number | null>(null);
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);

  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      setPhase('done');
      playSound('complete', soundEnabled);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, playSound, soundEnabled]);

  useEffect(() => {
    if (phase === 'done') {
      const unlocked = onFinish('quiz', score);
      setNewlyUnlocked(unlocked);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const current = questions[index];
  const isLast = index >= questions.length - 1;

  const startRound = () => {
    playSound('click', soundEnabled);
    setQuestions(buildRound());
    setIndex(0);
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setSelected(null);
    setNewlyUnlocked([]);
    setPhase('playing');
  };

  const answer = (optIndex: number) => {
    if (selected !== null || phase !== 'playing' || !current) return;
    setSelected(optIndex);
    const correct = optIndex === current.data.answer;
    if (correct) {
      playSound('success', soundEnabled);
      setScore((s) => s + 1);
    } else {
      playSound('error', soundEnabled);
    }
    setTimeout(() => {
      setSelected(null);
      if (isLast) {
        setPhase('done');
        playSound('complete', soundEnabled);
      } else {
        setIndex((i) => i + 1);
      }
    }, 1400);
  };

  const progressPct = useMemo(
    () => ((index + (selected !== null ? 1 : 0)) / questions.length) * 100,
    [index, selected, questions.length],
  );

  if (phase === 'idle') {
    return (
      <div className="max-w-2xl mx-auto text-center py-12 px-4">
        <div className="text-6xl mb-4">🌾⚡</div>
        <h3 className="text-2xl font-black text-yellow-400 mb-2">ক্রপ কুইকফায়ার (Crop Quickfire)</h3>
        <p className="text-white/70 mb-2">৬০ সেকেন্ডে সর্বোচ্চ সঠিক উত্তর দিন — এনসাইক্লোপিডিয়ার জ্ঞান ও হ্যান্ডবুকের বাস্তব ছবি দেখে রোগ চিনুন!</p>
        {bestScore > 0 && (
          <p className="text-yellow-400/80 text-sm font-bold mb-6 flex items-center justify-center gap-1">
            <Trophy className="w-4 h-4" /> সেরা স্কোর: {bestScore}/{QUESTIONS_PER_ROUND}
          </p>
        )}
        <button
          onClick={startRound}
          className="mt-4 px-8 py-4 bg-yellow-500 text-green-950 font-black rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-transform"
        >
          🚀 খেলা শুরু করুন
        </button>
      </div>
    );
  }

  if (phase === 'done') {
    const isNewBest = score >= bestScore && score > 0;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-xl mx-auto text-center py-12 px-4">
        <div className="text-6xl mb-4">{score >= 8 ? '🏆' : score >= 5 ? '🌟' : '🌱'}</div>
        <h3 className="text-2xl font-black text-yellow-400 mb-2">সময় শেষ!</h3>
        <p className="text-4xl font-black text-white mb-2">
          {score}
          <span className="text-white/50 text-2xl"> / {questions.length}</span>
        </p>
        {isNewBest && <p className="text-yellow-400 font-bold mb-2">🎉 নতুন সেরা স্কোর!</p>}
        {newlyUnlocked.length > 0 && (
          <p className="text-emerald-400 text-sm font-bold mb-4">🔓 {newlyUnlocked.length}টি নতুন আর্কেড অর্জন আনলক হয়েছে!</p>
        )}
        <p className="text-white/60 text-sm mb-6">আজ আবার খেলে আপনার দৈনিক streak বজায় রাখুন — আগামীকাল নতুন চ্যালেঞ্জ!</p>
        <button
          onClick={startRound}
          className="px-8 py-4 bg-yellow-500 text-green-950 font-black rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-transform inline-flex items-center gap-2"
        >
          <RotateCcw className="w-5 h-5" /> আবার খেলুন
        </button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* HUD */}
      <div className="flex items-center justify-between mb-2">
        <div className={`flex items-center gap-2 font-black ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-yellow-400'}`}>
          <Timer className="w-5 h-5" /> {timeLeft}s
        </div>
        <div className="text-white/70 text-sm font-bold">প্রশ্ন {index + 1}/{questions.length}</div>
        <div className="flex items-center gap-2 text-emerald-400 font-black">
          <CheckCircle className="w-5 h-5" /> {score}
        </div>
      </div>
      <div className="h-2 bg-green-900 rounded-full overflow-hidden mb-6">
        <motion.div className="h-full bg-yellow-500" animate={{ width: `${progressPct}%` }} transition={{ duration: 0.3 }} />
      </div>

      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={index}
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -40, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-green-900/60 border border-yellow-500/20 rounded-2xl p-5 mb-4">
              {/* The visual the question is about: real photo first, schematic
                  second, nothing for pure concept questions. */}
              <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
                {current.kind === 'photo' ? (
                  <SymptomPhoto photo={current.data.photo} className="h-32 w-32 sm:h-28 sm:w-28 shrink-0" />
                ) : current.data.visualKind ? (
                  <SymptomIllustration kind={current.data.visualKind} size={92} className="shrink-0" />
                ) : null}
                <p className="font-bold text-lg leading-snug flex-1">{current.data.q}</p>
              </div>
            </div>
            <div className="grid gap-3">
              {current.data.options.map((opt, i) => {
                const isCorrect = i === current.data.answer;
                const isSelected = i === selected;
                let cls = 'bg-green-800/60 border-white/10 hover:border-yellow-500/60 hover:bg-green-700/60';
                if (selected !== null) {
                  if (isCorrect) cls = 'bg-emerald-600/80 border-emerald-400';
                  else if (isSelected) cls = 'bg-red-600/80 border-red-400';
                  else cls = 'bg-green-900/40 border-white/5 opacity-50';
                }
                return (
                  <button
                    key={i}
                    onClick={() => answer(i)}
                    disabled={selected !== null}
                    className={`text-left px-5 py-3.5 rounded-xl border-2 font-semibold transition-all active:scale-[0.98] ${cls}`}
                  >
                    <span className="inline-block w-7 h-7 rounded-lg bg-black/20 text-center leading-7 mr-3 text-sm font-black">
                      {['ক', 'খ', 'গ', 'ঘ'][i]}
                    </span>
                    {opt}
                    {selected !== null && isCorrect && <CheckCircle className="inline w-5 h-5 ml-2 text-emerald-200" />}
                    {selected !== null && isSelected && !isCorrect && <X className="inline w-5 h-5 ml-2 text-red-200" />}
                  </button>
                );
              })}
            </div>
            {selected !== null && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 text-sm text-yellow-200">
                💡 {current.data.fact}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
