import { useCallback, useMemo, useRef, useState } from 'react';
import * as motion from 'motion/react-m';
import { Lightbulb, RotateCcw, Search, Trophy } from 'lucide-react';
import { HUNT_HINTS, HUNT_WORD_ART, HUNT_WORDS } from '../arcade/data';
import type { ArcadeGameId } from '../arcade/store';
import { SymptomIllustration } from '../arcade/symptom-art';

// --- Field Hunt: word-search "scouting" game — find hidden agri acronyms in the field grid ---
// When a word is found, its schematic illustration flashes up so the acronym
// stops being letters and becomes something the learner has SEEN.

const GRID = 10;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

interface Placement {
  word: string;
  cells: number[]; // indices into grid
}

interface BoardResult {
  grid: string[];
  placements: Placement[];
}

const genBoard = (): BoardResult => {
  const grid: string[] = Array(GRID * GRID).fill('');
  const placements: Placement[] = [];
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
  ];

  for (const word of HUNT_WORDS) {
    let placed = false;
    for (let attempt = 0; attempt < 200 && !placed; attempt++) {
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
      const r0 = Math.floor(Math.random() * GRID);
      const c0 = Math.floor(Math.random() * GRID);
      const rEnd = r0 + dr * (word.length - 1);
      const cEnd = c0 + dc * (word.length - 1);
      if (rEnd < 0 || rEnd >= GRID || cEnd < 0 || cEnd >= GRID) continue;

      const cells: number[] = [];
      let ok = true;
      for (let i = 0; i < word.length; i++) {
        const idx = (r0 + dr * i) * GRID + (c0 + dc * i);
        const existing = grid[idx];
        if (existing !== '' && existing !== word[i]) {
          ok = false;
          break;
        }
        cells.push(idx);
      }
      if (!ok) continue;
      cells.forEach((idx, i) => (grid[idx] = word[i]));
      placements.push({ word, cells });
      placed = true;
    }
    if (!placed) return genBoard(); // extremely unlikely; regenerate whole board
  }

  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === '') grid[i] = LETTERS[Math.floor(Math.random() * LETTERS.length)];
  }
  return { grid, placements };
};

interface HuntGameProps {
  soundEnabled: boolean;
  playSound: (name: 'click' | 'success' | 'error' | 'complete' | 'think', enabled: boolean) => void;
  bestScore: number;
  onFinish: (game: ArcadeGameId, score: number) => string[];
}

export default function HuntGame({ soundEnabled, playSound, bestScore, onFinish }: HuntGameProps) {
  const [board, setBoard] = useState<BoardResult>(genBoard);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [hintWord, setHintWord] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [foundWord, setFoundWord] = useState<string | null>(null);
  const [newlyUnlocked, setNewlyUnlocked] = useState<string[]>([]);
  const recordingRef = useRef(false);
  const recordedRef = useRef(false);

  const foundCells = useMemo(() => {
    const s = new Set<number>();
    for (const p of board.placements) {
      if (foundWords.includes(p.word)) p.cells.forEach((c) => s.add(c));
    }
    return s;
  }, [board, foundWords]);

  const won = foundWords.length === HUNT_WORDS.length;

  const finishIfWon = useCallback(
    (list: string[], usedHints: number) => {
      if (list.length === HUNT_WORDS.length && !recordedRef.current) {
        recordedRef.current = true;
        const score = Math.max(1, HUNT_WORDS.length - usedHints);
        const unlocked = onFinish('hunt', score);
        setNewlyUnlocked(unlocked);
        playSound('complete', soundEnabled);
      }
    },
    [onFinish, playSound, soundEnabled],
  );

  const handleCellDown = (idx: number) => {
    if (won || foundCells.has(idx)) return;
    recordingRef.current = true;
    setSelected([idx]);
  };

  const handleCellEnter = (idx: number) => {
    if (!recordingRef.current || won) return;
    setSelected((prev) => {
      if (foundCells.has(idx)) return prev;
      // Backtracking must be checked before the generic duplicate-cell guard.
      if (prev.includes(idx)) {
        return prev.length >= 2 && prev[prev.length - 2] === idx ? prev.slice(0, -1) : prev;
      }
      if (prev.length === 0) return [idx];

      const last = prev[prev.length - 1];
      const rowLast = Math.floor(last / GRID), colLast = last % GRID;
      const rowI = Math.floor(idx / GRID), colI = idx % GRID;
      let stepR: number;
      let stepC: number;

      if (prev.length === 1) {
        const dR = rowI - rowLast, dC = colI - colLast;
        // Words run horizontally, vertically or diagonally at 45 degrees.
        if (dR !== 0 && dC !== 0 && Math.abs(dR) !== Math.abs(dC)) return prev;
        stepR = Math.sign(dR);
        stepC = Math.sign(dC);
      } else {
        const first = prev[0], second = prev[1];
        const stepR0 = Math.sign(Math.floor(second / GRID) - Math.floor(first / GRID));
        const stepC0 = Math.sign((second % GRID) - (first % GRID));
        const dR = rowI - rowLast, dC = colI - colLast;
        const distance = stepR0 !== 0 ? dR * stepR0 : dC * stepC0;
        if (distance <= 0 || dR !== stepR0 * distance || dC !== stepC0 * distance) return prev;
        stepR = stepR0;
        stepC = stepC0;
      }

      const distance = Math.max(Math.abs(rowI - rowLast), Math.abs(colI - colLast));
      const additions: number[] = [];
      for (let step = 1; step <= distance; step++) {
        const cell = (rowLast + stepR * step) * GRID + (colLast + stepC * step);
        if (foundCells.has(cell) || prev.includes(cell)) return prev;
        additions.push(cell);
      }
      return [...prev, ...additions];
    });
  };

  const handleUp = () => {
    if (!recordingRef.current) return;
    recordingRef.current = false;
    const sel = selected;
    const selStr = sel.map((i) => board.grid[i]).join('');
    const revStr = [...selStr].reverse().join('');
    const placementMatch = board.placements.find(
      (p) => !foundWords.includes(p.word) && (p.word === selStr || p.word === revStr),
    );

    if (placementMatch) {
      playSound('success', soundEnabled);
      const updated = [...foundWords, placementMatch.word];
      setFoundWords(updated);
      setFoundWord(placementMatch.word);
      if (hintWord === placementMatch.word) setHintWord(null);
      finishIfWon(updated, hintsUsed);
    } else if (sel.length > 1) {
      playSound('error', soundEnabled);
    }
    setSelected([]);
  };

  const useHint = () => {
    const remaining = HUNT_WORDS.filter((w) => !foundWords.includes(w));
    if (remaining.length === 0) return;
    playSound('think', soundEnabled);
    setHintsUsed((h) => h + 1);
    setHintWord(remaining[0]);
  };

  const restart = () => {
    playSound('click', soundEnabled);
    setBoard(genBoard());
    setFoundWords([]);
    setSelected([]);
    setHintWord(null);
    setHintsUsed(0);
    setFoundWord(null);
    setNewlyUnlocked([]);
    recordedRef.current = false;
  };

  const selSet = new Set(selected);

  return (
    <div className="max-w-xl mx-auto px-4 py-6 select-none touch-none">
      <div className="text-center mb-5">
        <h3 className="text-xl font-black text-yellow-400 flex items-center justify-center gap-2">
          <Search className="w-6 h-6" /> মাঠ অনুসন্ধান (Field Hunt)
        </h3>
        <p className="text-white/60 text-sm mt-1">মাঠের জালে লুকানো বালাই ব্যবস্থাপনার শব্দ খুঁজে বের করুন — আঙুল টেনে নির্বাচন করুন।</p>
        <div className="flex items-center justify-center gap-4 mt-2 text-sm font-bold">
          <span className="text-emerald-400">খুঁজে পেয়েছেন: {foundWords.length}/{HUNT_WORDS.length}</span>
          {bestScore > 0 && (
            <span className="text-yellow-400 flex items-center gap-1">
              <Trophy className="w-4 h-4" /> সেরা: {bestScore}
            </span>
          )}
        </div>
      </div>

      {/* Grid */}
      <div
        className="grid gap-1 bg-green-950/60 p-3 rounded-2xl border border-yellow-500/20 mx-auto"
        style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))`, touchAction: 'none' }}
        onPointerDown={(event) => {
          const cell = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-hunt-cell]');
          if (!cell) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          handleCellDown(Number(cell.dataset.huntCell));
        }}
        onPointerMove={(event) => {
          if (!recordingRef.current) return;
          // Touch browsers implicitly capture a pointer on the first button.
          // Hit-test the visible cell so a drag can cross cells on touch and mouse.
          const cell = document.elementFromPoint(event.clientX, event.clientY)
            ?.closest<HTMLElement>('[data-hunt-cell]');
          if (cell) handleCellEnter(Number(cell.dataset.huntCell));
        }}
        onPointerUp={handleUp}
        onPointerCancel={() => {
          recordingRef.current = false;
          setSelected([]);
        }}
      >
        {board.grid.map((letter, idx) => {
          const isFound = foundCells.has(idx);
          const isSel = selSet.has(idx);
          return (
            <button
              key={idx}
              data-hunt-cell={idx}
              aria-label={`ঘর ${Math.floor(idx / GRID) + 1}, ${(idx % GRID) + 1}: ${letter}`}
              className={`aspect-square rounded-md font-black text-sm sm:text-base flex items-center justify-center transition-colors
                ${isFound ? 'bg-emerald-500 text-green-950' : isSel ? 'bg-yellow-400 text-green-950 scale-105' : 'bg-green-800/70 text-white/80 hover:bg-green-700'}`}
            >
              {letter}
            </button>
          );
        })}
      </div>

      {/* Word list */}
      <div className="flex flex-wrap justify-center gap-2 mt-4">
        {HUNT_WORDS.map((w) => {
          const done = foundWords.includes(w);
          return (
            <span
              key={w}
              className={`px-3 py-1.5 rounded-lg font-black text-sm tracking-wider border
                ${done ? 'bg-emerald-600/40 border-emerald-400 text-emerald-200 line-through' : 'bg-green-800/60 border-white/10 text-white/80'}
                ${hintWord === w ? 'ring-2 ring-yellow-400 animate-pulse' : ''}`}
            >
              {w}
            </span>
          );
        })}
      </div>

      {hintWord && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-yellow-300 text-sm mt-3 font-bold">
          💡 {hintWord} মানে: {HUNT_HINTS[hintWord]}
        </motion.p>
      )}

      {/* Found-word visual flash: the acronym becomes a picture */}
      {foundWord && (
        <motion.div
          key={foundWord}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mx-auto mt-3 flex max-w-sm items-center gap-3 rounded-2xl border-2 border-emerald-400/50 bg-green-900/70 p-3"
        >
          <SymptomIllustration kind={HUNT_WORD_ART[foundWord] ?? 'healthy'} size={64} className="shrink-0" />
          <div className="min-w-0 text-left">
            <p className="text-sm font-black text-emerald-300">✓ পেয়েছেন: {foundWord}</p>
            <p className="text-xs leading-5 text-white/75">{foundWord} মানে: {HUNT_HINTS[foundWord]}</p>
          </div>
        </motion.div>
      )}

      <div className="flex justify-center gap-3 mt-5">
        {!won && (
          <button
            onClick={useHint}
            className="px-5 py-2.5 bg-green-700 hover:bg-green-600 border border-yellow-500/30 rounded-xl font-bold text-sm inline-flex items-center gap-2 active:scale-95 transition-all"
          >
            <Lightbulb className="w-4 h-4 text-yellow-400" /> হিন্ট ({hintsUsed})
          </button>
        )}
        <button
          onClick={restart}
          className="px-5 py-2.5 bg-green-700 hover:bg-green-600 border border-yellow-500/30 rounded-xl font-bold text-sm inline-flex items-center gap-2 active:scale-95 transition-all"
        >
          <RotateCcw className="w-4 h-4" /> নতুন মাঠ
        </button>
      </div>

      {won && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-6 bg-green-900/70 border-2 border-yellow-500/40 rounded-2xl p-6 text-center">
          <div className="text-5xl mb-2">🔍🌾</div>
          <h4 className="text-xl font-black text-yellow-400 mb-1">দারুণ স্কাউট!</h4>
          <p className="text-white/70 text-sm mb-1">
            সব শব্দ খুঁজে পেয়েছেন{hintsUsed > 0 ? ` (${hintsUsed}টি হিন্ট ব্যবহার করেছেন)` : ' — হিন্ট ছাড়াই! দারুণ!'}
          </p>
          {newlyUnlocked.length > 0 && (
            <p className="text-emerald-400 text-sm font-bold mb-2">🔓 {newlyUnlocked.length}টি নতুন আর্কেড অর্জন!</p>
          )}
          <button
            onClick={restart}
            className="mt-3 px-6 py-3 bg-yellow-500 text-green-950 font-black rounded-xl inline-flex items-center gap-2 hover:scale-105 active:scale-95 transition-transform"
          >
            <RotateCcw className="w-5 h-5" /> আরেকটি মাঠ
          </button>
        </motion.div>
      )}
    </div>
  );
}
