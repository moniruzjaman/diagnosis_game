import { useMemo, useState } from 'react';
import * as motion from 'motion/react-m';
import { Brain, RotateCcw, Trophy } from 'lucide-react';
import { MATCH_PAIRS } from '../arcade/data';
import type { ArcadeGameId } from '../arcade/store';

// --- Symptom ↔ Cause Memory Match: flip cards to pair symptoms with their causes ---

interface CardDef {
  key: string;
  pairId: string;
  label: string;
  kind: 'symptom' | 'cause';
}

interface MatchGameProps {
  soundEnabled: boolean;
  playSound: (name: 'click' | 'success' | 'error' | 'complete', enabled: boolean) => void;
  bestScore: number;
  onFinish: (game: ArcadeGameId, score: number) => string[];
}

const buildDeck = (): CardDef[] => {
  const cards: CardDef[] = [];
  for (const p of MATCH_PAIRS) {
    cards.push({ key: `${p.id}-s`, pairId: p.id, label: p.symptom, kind: 'symptom' });
    cards.push({ key: `${p.id}-c`, pairId: p.id, label: p.cause, kind: 'cause' });
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
};

export default function MatchGame({ soundEnabled, playSound, bestScore, onFinish }: MatchGameProps) {
  const [deck, setDeck] = useState<CardDef[]>(buildDeck);
  const [flipped, setFlipped] = useState<string[]>([]); // keys currently face-up (max 2)
  const [matched, setMatched] = useState<string[]>([]); // pairIds matched
  const [moves, setMoves] = useState(0);
  const [mismatchFlash, setMismatchFlash] = useState<string[]>([]);
  const [resultRecorded, setResultRecorded] = useState(false);
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);

  const totalPairs = MATCH_PAIRS.length;
  const won = matched.length === totalPairs;

  // Score = pairs matched minus penalty for excess moves (min 1 per pair efficiency)
  const score = useMemo(() => {
    if (!won) return 0;
    const perfect = totalPairs; // minimum possible moves
    return Math.max(1, totalPairs - Math.max(0, moves - perfect * 2));
  }, [won, moves, totalPairs]);

  const onCardClick = (card: CardDef) => {
    if (won || flipped.includes(card.key) || matched.includes(card.pairId) || flipped.length >= 2) return;
    playSound('click', soundEnabled);
    const next = [...flipped, card.key];
    setFlipped(next);

    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((k) => deck.find((c) => c.key === k)!);
      if (a.pairId === b.pairId && a.kind !== b.kind) {
        // Match!
        playSound('success', soundEnabled);
        setTimeout(() => {
          setMatched((prev) => {
            const updated = [...prev, a.pairId];
            if (updated.length === totalPairs && !resultRecorded) {
              setResultRecorded(true);
              const unlockedAfterWin = onFinish('match', Math.max(1, totalPairs - Math.max(0, moves + 1 - totalPairs * 2)));
              setNewlyUnlocked(unlockedAfterWin);
              playSound('complete', soundEnabled);
            }
            return updated;
          });
          setFlipped([]);
        }, 450);
      } else {
        playSound('error', soundEnabled);
        setMismatchFlash(next);
        setTimeout(() => {
          setFlipped([]);
          setMismatchFlash([]);
        }, 800);
      }
    }
  };

  const restart = () => {
    playSound('click', soundEnabled);
    setDeck(buildDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setMismatchFlash([]);
    setResultRecorded(false);
    setNewlyUnlocked([]);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-black text-yellow-400 flex items-center justify-center gap-2">
          <Brain className="w-6 h-6" /> লক্ষণ-কারণ মিলান (Symptom Match)
        </h3>
        <p className="text-white/60 text-sm mt-1">কার্ড পাল্টে প্রতিটি রোগের লক্ষণকে তার সঠিক কারণের সাথে মেলান।</p>
        <div className="flex items-center justify-center gap-4 mt-3 text-sm font-bold">
          <span className="text-white/70">চাল: {moves}</span>
          <span className="text-emerald-400">মিল: {matched.length}/{totalPairs}</span>
          {bestScore > 0 && (
            <span className="text-yellow-400 flex items-center gap-1">
              <Trophy className="w-4 h-4" /> সেরা: {bestScore}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {deck.map((card) => {
          const isMatched = matched.includes(card.pairId);
          const isFaceUp = flipped.includes(card.key) || isMatched;
          const isWrong = mismatchFlash.includes(card.key);
          return (
            <motion.button
              key={card.key}
              onClick={() => onCardClick(card)}
              whileTap={{ scale: 0.94 }}
              className={`relative min-h-[96px] rounded-xl border-2 p-2 text-xs font-bold transition-colors overflow-hidden flex items-center justify-center text-center leading-tight
                ${isMatched
                  ? 'bg-emerald-600/40 border-emerald-400 text-emerald-100'
                  : isWrong
                    ? 'bg-red-600/50 border-red-400 text-white'
                    : isFaceUp
                      ? 'bg-yellow-500/20 border-yellow-400 text-yellow-100'
                      : 'bg-green-800/70 border-white/10 hover:border-yellow-500/50 text-transparent'}`}
            >
              {isFaceUp ? (
                <span>
                  <span className="block text-lg mb-1">{card.kind === 'symptom' ? '🔍' : '🧪'}</span>
                  {card.label}
                </span>
              ) : (
                <span className="text-3xl select-none">🌿</span>
              )}
            </motion.button>
          );
        })}
      </div>

      {won && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8 bg-green-900/70 border-2 border-yellow-500/40 rounded-2xl p-6 text-center">
          <div className="text-5xl mb-2">🎯</div>
          <h4 className="text-xl font-black text-yellow-400 mb-1">দারুণ! সব জোড়া মিলে গেছে</h4>
          <p className="text-white/70 text-sm mb-1">
            {moves} চালে শেষ করেছেন — {score} পয়েন্ট {score >= totalPairs ? '(নিখুঁত স্মৃতিশক্তি!)' : ''}
          </p>
          {newlyUnlocked.length > 0 && (
            <p className="text-emerald-400 text-sm font-bold mb-2">🔓 {newlyUnlocked.length}টি নতুন আর্কেড অর্জন!</p>
          )}
          <button
            onClick={restart}
            className="mt-3 px-6 py-3 bg-yellow-500 text-green-950 font-black rounded-xl inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform"
          >
            <RotateCcw className="w-5 h-5" /> আবার খেলুন
          </button>
        </motion.div>
      )}
    </div>
  );
}
