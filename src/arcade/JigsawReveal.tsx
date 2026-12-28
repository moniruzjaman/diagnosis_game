/**
 * src/arcade/JigsawReveal.tsx — ছবি জোড়া লাগান (Image Jigsaw Reveal)
 *
 * "Image broken into N parts, align the parts for the true result" — a
 * generic, content-agnostic jigsaw. Two content modes:
 *  - `kind`: a schematic illustration from symptom-art.tsx, sliced into an
 *    NxN grid purely via SVG `viewBox` (pieces always line up pixel-exact).
 *  - `photo`: a REAL handbook photograph (URL from symptom-photos.ts),
 *    sliced with CSS background-position — same exact-fit guarantee.
 * Tap two tiles to swap them; solving the grid (every tile back in its
 * original slot) calls `onSolved`.
 *
 * Built to be dropped into an EXISTING game as a bonus/confirmation round
 * (see MatchGame.tsx) rather than shipped as its own catalog entry.
 */

import { useEffect, useMemo, useState, useCallback } from 'react';
import { SymptomIllustration, type VisualKind } from './symptom-art';

export interface JigsawRevealProps {
  kind?: VisualKind;
  /** Real photo URL (wins over `kind` when both are given). */
  photo?: string;
  cols?: number; // default 3 -> 9 pieces (try 2 for a gentler round)
  tileSize?: number;
  onSolved?: () => void;
  language?: 'bn' | 'en';
}

function shuffledOrder(n: number): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  // Fisher-Yates, then retry if it happens to land on the solved order.
  do {
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.every((v, i) => v === i));
  return order;
}

export function JigsawReveal({ kind, photo, cols = 3, tileSize = 72, onSolved, language = 'bn' }: JigsawRevealProps) {
  const n = cols * cols;
  const [order, setOrder] = useState<number[]>(() => shuffledOrder(n));
  const [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);

  const isSolved = useMemo(() => order.every((v, i) => v === i), [order]);

  useEffect(() => {
    if (isSolved && !solved) {
      setSolved(true);
      onSolved?.();
    }
  }, [isSolved, solved, onSolved]);

  const tapTile = useCallback((slot: number) => {
    if (solved) return;
    if (selected === null) {
      setSelected(slot);
      return;
    }
    if (selected === slot) {
      setSelected(null);
      return;
    }
    setOrder((prev) => {
      const next = [...prev];
      [next[selected], next[slot]] = [next[slot], next[selected]];
      return next;
    });
    setSelected(null);
  }, [selected, solved]);

  const reshuffle = useCallback(() => {
    setOrder(shuffledOrder(n));
    setSelected(null);
    setSolved(false);
  }, [n]);

  const bn = language === 'bn';

  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs font-bold text-white/70">
        {bn ? 'দুটি টুকরায় ট্যাপ করে জায়গা বদলান — সঠিক ক্রমে সাজান' : 'Tap two tiles to swap — reassemble the image'}
      </p>
      <div
        className="grid gap-0.5 rounded-xl border border-white/15 bg-black/30 p-1"
        style={{ gridTemplateColumns: `repeat(${cols}, ${tileSize}px)` }}
      >
        {order.map((pieceIndex, slot) => {
          const row = Math.floor(pieceIndex / cols);
          const col = pieceIndex % cols;
          const isSelected = selected === slot;
          return (
            <button
              key={slot}
              type="button"
              onClick={() => tapTile(slot)}
              aria-label={bn ? `টুকরা ${slot + 1}` : `Tile ${slot + 1}`}
              className={`transition-transform ${isSelected ? 'scale-95 ring-2 ring-yellow-400' : 'hover:brightness-110'}`}
              style={{ lineHeight: 0 }}
            >
              {photo ? (
                <span
                  role="img"
                  style={{
                    display: 'block',
                    width: tileSize,
                    height: tileSize,
                    borderRadius: 6,
                    backgroundColor: '#0f2e14',
                    backgroundImage: `url(${photo})`,
                    backgroundSize: `${cols * 100}% ${cols * 100}%`,
                    backgroundPosition: `${cols > 1 ? (col / (cols - 1)) * 100 : 50}% ${cols > 1 ? (row / (cols - 1)) * 100 : 50}%`,
                  }}
                />
              ) : (
                <SymptomIllustration kind={kind ?? 'healthy'} size={tileSize} crop={{ row, col, cols }} />
              )}
            </button>
          );
        })}
      </div>
      {solved ? (
        <p className="text-sm font-black text-emerald-400">
          {bn ? '✓ ছবি সম্পূর্ণ — লক্ষণটি এখন স্পষ্ট!' : '✓ Image complete — the symptom is now clear!'}
        </p>
      ) : (
        <button
          type="button"
          onClick={reshuffle}
          className="text-xs font-bold text-white/50 underline underline-offset-2 hover:text-white/80"
        >
          {bn ? 'আবার এলোমেলো করুন' : 'Reshuffle'}
        </button>
      )}
    </div>
  );
}
