import { useMemo, useRef, useState } from 'react';
import * as motion from 'motion/react-m';
import { RotateCcw, ShieldCheck, Trophy } from 'lucide-react';
import { SORT_ITEMS } from '../arcade/data';
import type { SortBin } from '../arcade/data';
import type { ArcadeGameId } from '../arcade/store';
import { SymptomIllustration, type VisualKind } from '../arcade/symptom-art';

// --- IPM Sorter: drag/tap practices into Cultural / Biological / Chemical buckets.
//     Teaches the IPM hierarchy — chemicals are always the last resort.
//     Each bin is illustrated with a small representative schematic so the
//     category itself is recognised visually, not just read. ---

const BINS: { id: SortBin; label: string; color: string; ring: string; art: VisualKind }[] = [
  { id: 'cultural', label: 'সাংস্কৃতিক ও যান্ত্রিক', color: 'border-sky-400 bg-sky-500/15', ring: 'ring-sky-400', art: 'cultural_control' },
  { id: 'biological', label: 'জৈবিক দমন', color: 'border-emerald-400 bg-emerald-500/15', ring: 'ring-emerald-400', art: 'bio_control' },
  { id: 'chemical', label: 'রাসায়নিক (সর্বশেষ)', color: 'border-red-400 bg-red-500/15', ring: 'ring-red-400', art: 'chemical_control' },
];

interface SortGameProps {
  soundEnabled: boolean;
  playSound: (name: 'click' | 'success' | 'error' | 'complete' | 'think', enabled: boolean) => void;
  bestScore: number;
  onFinish: (game: ArcadeGameId, score: number) => string[];
}

const shuffledIndices = () => {
  const a = SORT_ITEMS.map((_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function SortGame({ soundEnabled, playSound, bestScore, onFinish }: SortGameProps) {
  const [order, setOrder] = useState<number[]>(shuffledIndices);
  const [placed, setPlaced] = useState<Record<number, SortBin>>({}); // itemIndex -> bin
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [wrongFlash, setWrongFlash] = useState<SortBin | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);
  const recordedRef = useRef(false);

  const total = SORT_ITEMS.length;
  const placedCount = Object.keys(placed).length;
  const won = placedCount === total;
  const currentItem = useMemo(() => (won ? null : SORT_ITEMS[order[placedCount]]), [won, order, placedCount]);

  const tryPlace = (bin: SortBin) => {
    if (won) return;
    const idx = selectedItem ?? (!won ? order[placedCount] : null);
    if (idx === null) return;
    const item = SORT_ITEMS[idx];
    if (item.bin === bin) {
      playSound('success', soundEnabled);
      const nextPlaced = { ...placed, [idx]: bin };
      setPlaced(nextPlaced);
      setSelectedItem(null);
      if (Object.keys(nextPlaced).length === total && !recordedRef.current) {
        recordedRef.current = true;
        const score = Math.max(1, total - mistakes);
        const unlocked = onFinish('sort', score);
        setNewlyUnlocked(unlocked);
        playSound('complete', soundEnabled);
      }
    } else {
      playSound('error', soundEnabled);
      setMistakes((m) => m + 1);
      setWrongFlash(bin);
      setTimeout(() => setWrongFlash(null), 600);
    }
  };

  const restart = () => {
    playSound('click', soundEnabled);
    setOrder(shuffledIndices());
    setPlaced({});
    setSelectedItem(null);
    setMistakes(0);
    setNewlyUnlocked([]);
    recordedRef.current = false;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="text-center mb-5">
        <h3 className="text-xl font-black text-yellow-400 flex items-center justify-center gap-2">
          <ShieldCheck className="w-6 h-6" /> আইপিএম সর্টার (IPM Sorter)
        </h3>
        <p className="text-white/60 text-sm mt-1">
          প্রতিটি বালাই দমন পদ্ধতিকে সঠিক খাতায় ফেলুন — মনে রাখবেন, রাসায়নিক সবসময় <b className="text-red-300">সর্বশেষ উপায়</b>!
        </p>
        <div className="flex items-center justify-center gap-4 mt-2 text-sm font-bold">
          <span className="text-emerald-400">সাজানো: {placedCount}/{total}</span>
          <span className={mistakes > 0 ? 'text-red-400' : 'text-white/70'}>ভুল: {mistakes}</span>
          {bestScore > 0 && (
            <span className="text-yellow-400 flex items-center gap-1">
              <Trophy className="w-4 h-4" /> সেরা: {bestScore}
            </span>
          )}
        </div>
      </div>

      {/* Current practice card */}
      {!won && currentItem && (
        <motion.div
          key={`${placedCount}-${currentItem.label}`}
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mx-auto max-w-md bg-green-900/70 border-2 border-yellow-500/40 rounded-2xl p-5 text-center mb-6"
        >
          <p className="text-xs uppercase tracking-widest text-yellow-400 font-black mb-1">এই পদ্ধতিটি কোন খাতার?</p>
          <p className="text-xl font-black text-white">{currentItem.label}</p>
        </motion.div>
      )}

      {/* Drop bins */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {BINS.map((bin) => {
          const itemsInBin = SORT_ITEMS.map((it, i) => ({ it, i })).filter(({ i }) => placed[i] === bin.id);
          return (
            <button
              key={bin.id}
              onClick={() => tryPlace(bin.id)}
              className={`min-h-[150px] rounded-2xl border-2 p-3 text-left transition-all active:scale-[0.98] ${bin.color} ${
                wrongFlash === bin.id ? 'ring-4 ring-red-500 animate-pulse' : ''
              } hover:brightness-125`}
            >
              <div className="mb-2 flex items-center gap-3">
                <SymptomIllustration kind={bin.art} size={52} className="shrink-0 rounded-lg" />
                <div className="font-black text-white">{bin.label}</div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {itemsInBin.map(({ it }) => (
                  <span key={it.label} className="text-[11px] bg-black/30 rounded-md px-2 py-1 text-white/85 font-semibold">
                    {it.label}
                  </span>
                ))}
                {itemsInBin.length === 0 && <span className="text-white/30 text-xs italic">এখানে ট্যাপ করুন…</span>}
              </div>
            </button>
          );
        })}
      </div>

      {won && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-6 bg-green-900/70 border-2 border-yellow-500/40 rounded-2xl p-6 text-center">
          <div className="text-5xl mb-2">🛡️✅</div>
          <h4 className="text-xl font-black text-yellow-400 mb-1">আপনি সত্যিকারের IPM বিশেষজ্ঞ!</h4>
          <p className="text-white/70 text-sm mb-1">
            {total}টি পদ্ধতি সাজানো শেষ{mistakes === 0 ? ' — একদম নিখুঁত!' : ` (${mistakes}টি ভুল)।`}
          </p>
          <p className="text-white/50 text-xs mb-2">💡 মূল শিক্ষা: সাংস্কৃতিক → জৈবিক → রাসায়নিক (প্রয়োজনে ও সর্বশেষ)।</p>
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

      {!won && (
        <p className="text-center text-white/40 text-xs mt-4">
          বর্তমান কার্ডের পদ্ধতির জন্য সঠিক খাতায় ট্যাপ করুন (অথবা ড্র্যাগ-এন্ড-ড্রপ মোবাইলে আস্তে ধরে টানুন)।
        </p>
      )}
    </div>
  );
}
