import { useMemo, useState } from 'react';
import * as motion from 'motion/react-m';
import { Brain, RotateCcw, Trophy } from 'lucide-react';
import { MATCH_PAIRS, pairPhoto } from '../arcade/data';
import type { MatchPair } from '../arcade/data';
import type { ArcadeGameId } from '../arcade/store';
import { SymptomIllustration } from '../arcade/symptom-art';
import { JigsawReveal } from '../arcade/JigsawReveal';
import { SymptomPhoto } from '../arcade/SymptomPhoto';
import { photoCitation, photoUrl, type SymptomPhoto as HandbookPhoto } from '../arcade/symptom-photos';

// --- Symptom ↔ Cause Memory Match: flip cards to pair symptoms with their causes ---
//
// Visual edition: the deck mixes the original rice pairs (schematic SVG art)
// with pairs from the appendix-5 handbook (REAL photographs), so the memory
// game itself teaches book content. A round draws a random 8 of the 14 pairs,
// then a bonus jigsaw round reassembles one matched symptom picture.

const ROUND_PAIRS = 8;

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

const shuffle = <T,>(arr: readonly T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Everything that must stay stable for one round (deck, photos, bonus). */
interface Round {
  pairs: MatchPair[];
  deck: CardDef[];
  photos: Record<string, HandbookPhoto | undefined>;
  bonusPair: MatchPair;
  bonusOptions: MatchPair[];
}

const buildRound = (): Round => {
  const pairs = shuffle(MATCH_PAIRS).slice(0, ROUND_PAIRS);
  const cards: CardDef[] = [];
  for (const p of pairs) {
    cards.push({ key: `${p.id}-s`, pairId: p.id, label: p.symptom, kind: 'symptom' });
    cards.push({ key: `${p.id}-c`, pairId: p.id, label: p.cause, kind: 'cause' });
  }
  const photos: Record<string, HandbookPhoto | undefined> = {};
  for (const p of pairs) photos[p.id] = pairPhoto(p);
  // Bonus: prefer a real-photo pair so the jigsaw reassembles a genuine picture.
  const photoPairs = pairs.filter((p) => photos[p.id]);
  const bonusPair = (photoPairs.length ? photoPairs : pairs)[Math.floor(Math.random() * (photoPairs.length || pairs.length))];
  const distractors = shuffle(pairs.filter((p) => p.id !== bonusPair.id)).slice(0, 2);
  return { pairs, deck: shuffle(cards), photos, bonusPair, bonusOptions: shuffle([bonusPair, ...distractors]) };
};

export default function MatchGame({ soundEnabled, playSound, bestScore, onFinish }: MatchGameProps) {
  const [round, setRound] = useState<Round>(buildRound);
  const [flipped, setFlipped] = useState<string[]>([]); // keys currently face-up (max 2)
  const [matched, setMatched] = useState<string[]>([]); // pairIds matched
  const [moves, setMoves] = useState(0);
  const [mismatchFlash, setMismatchFlash] = useState<string[]>([]);
  const [resultRecorded, setResultRecorded] = useState(false);
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);

  // --- Bonus round: reassemble a jigsaw of one matched symptom, then pick
  // its cause among two "confusing" (visually similar) look-alikes. Shown
  // after the memory-match win, reusing the same round content. ---
  const [jigsawSolved, setJigsawSolved] = useState(false);
  const [bonusPick, setBonusPick] = useState<string | null>(null);

  const totalPairs = round.pairs.length;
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
      const [a, b] = next.map((k) => round.deck.find((c) => c.key === k)!);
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
    setRound(buildRound());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setMismatchFlash([]);
    setResultRecorded(false);
    setNewlyUnlocked([]);
    setJigsawSolved(false);
    setBonusPick(null);
  };

  const bonusPhoto = round.photos[round.bonusPair.id];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="text-center mb-6">
        <h3 className="text-xl font-black text-yellow-400 flex items-center justify-center gap-2">
          <Brain className="w-6 h-6" /> লক্ষণ-কারণ মিলান (Symptom Match)
        </h3>
        <p className="text-white/60 text-sm mt-1">কার্ড পাল্টে প্রতিটি রোগের লক্ষণকে তার সঠিক কারণের সাথে মেলান — বাস্তব ছবি ও চিত্রের সাথে।</p>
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
        {round.deck.map((card) => {
          const isMatched = matched.includes(card.pairId);
          const isFaceUp = flipped.includes(card.key) || isMatched;
          const isWrong = mismatchFlash.includes(card.key);
          const pair = round.pairs.find((p) => p.id === card.pairId)!;
          const photo = round.photos[card.pairId];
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
                card.kind === 'symptom' ? (
                  <span className="flex w-full flex-col items-center gap-1">
                    {photo ? (
                      <SymptomPhoto photo={photo} fallbackKind={pair.visualKind ?? 'healthy'} className="h-20 w-full" showCitation={false} />
                    ) : (
                      <SymptomIllustration kind={pair.visualKind ?? 'healthy'} size={56} />
                    )}
                    <span className="text-[11px] leading-tight">{card.label}</span>
                  </span>
                ) : (
                  <span>
                    <span className="block text-lg mb-1">🧪</span>
                    {card.label}
                  </span>
                )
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

          <div className="mt-6 border-t border-white/10 pt-5">
            <h5 className="text-base font-black text-cyan-300 mb-1">বোনাস: ছবি জোড়া লাগান</h5>
            <p className="text-white/60 text-xs mb-3">টুকরাগুলো সাজিয়ে লক্ষণের পূর্ণ ছবি তৈরি করুন, তারপর সঠিক কারণ বেছে নিন।</p>
            <div className="flex justify-center">
              <JigsawReveal
                photo={bonusPhoto ? photoUrl(bonusPhoto.file) : undefined}
                kind={round.bonusPair.visualKind}
                onSolved={() => setJigsawSolved(true)}
                language="bn"
              />
            </div>
            {jigsawSolved && bonusPhoto && (
              <p className="mt-3 text-[11px] leading-5 text-white/60">
                📷 {bonusPhoto.titleBn} — {bonusPhoto.captionBn} <span className="text-emerald-300/90">({photoCitation(bonusPhoto)})</span>
              </p>
            )}
            {jigsawSolved && (
              <div className="mt-4">
                <p className="text-white/70 text-xs mb-2">এই লক্ষণের সঠিক কারণ কোনটি?</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {round.bonusOptions.map((opt) => {
                    const isPicked = bonusPick === opt.id;
                    const isCorrectPick = isPicked && opt.id === round.bonusPair.id;
                    const isWrongPick = isPicked && opt.id !== round.bonusPair.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setBonusPick(opt.id)}
                        disabled={bonusPick !== null}
                        className={`rounded-xl border-2 px-3 py-2 text-xs font-bold transition-colors
                          ${isCorrectPick ? 'border-emerald-400 bg-emerald-600/40 text-emerald-100'
                            : isWrongPick ? 'border-red-400 bg-red-600/40 text-white'
                            : bonusPick !== null && opt.id === round.bonusPair.id ? 'border-emerald-400 bg-emerald-600/20 text-emerald-200'
                            : 'border-white/20 bg-green-900/50 text-white/85 hover:border-cyan-300/60'}`}
                      >
                        {opt.cause}
                      </button>
                    );
                  })}
                </div>
                {bonusPick && (
                  <p className={`mt-2 text-xs font-bold ${bonusPick === round.bonusPair.id ? 'text-emerald-400' : 'text-red-300'}`}>
                    {bonusPick === round.bonusPair.id ? '✓ সঠিক! দুটি কাছাকাছি লক্ষণকে আলাদা করতে পারছেন।' : '✗ আবার মিলিয়ে দেখুন — লক্ষণটি আগের ছবিতে আবার দেখুন।'}
                  </p>
                )}
              </div>
            )}
          </div>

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
