import { useEffect, useState } from 'react';
import { queueAchievement, queueGameResult } from '../game-sync';

// --- Arcade engagement store: daily streaks, best scores & arcade achievements (localStorage) ---

const STORAGE_KEY = 'smartfarmer_arcade_v1';

export type ArcadeGameId = 'quiz' | 'match' | 'hunt' | 'sort' | 'snake3d' | 'triangle3d' | 'patch3d';

export const QUICK_GAME_IDS = ['quiz', 'match', 'hunt', 'sort'] as const;
export const ALL_ARCADE_GAME_IDS: ArcadeGameId[] = [
  ...QUICK_GAME_IDS, 'snake3d', 'triangle3d', 'patch3d',
];

export interface ArcadeAchievement {
  id: string;
  title: string;
  description: string;
}

export const ARCADE_ACHIEVEMENTS: ArcadeAchievement[] = [
  { id: 'first_game', title: 'খেলার সূচনা (First Harvest)', description: 'আর্কেডের প্রথম মিনি-গেমটি খেলেছেন।' },
  { id: 'perfect_quiz', title: 'জ্ঞানী কৃষক (Quiz Master)', description: 'ক্রপ কুইকফায়ারে ১০/১০ সঠিক উত্তর দিয়েছেন।' },
  { id: 'match_expert', title: 'তীক্ষ্ণ চোখ (Match Wizard)', description: 'লক্ষণ-কারণ মিলানে ৬ জোড়া কম সম্বরণে মেলাতে পেরেছেন।' },
  { id: 'all_games', title: 'দ্রুত অনুশীলন চ্যাম্পিয়ন (Quick Arcade Champion)', description: 'চারটি দ্রুত অনুশীলন মিনি-গেমেই অন্তত একবার খেলেছেন।' },
  { id: 'all_arcade_games', title: 'পূর্ণাঙ্গ আর্কেড চ্যাম্পিয়ন (All-Games Champion)', description: 'সাতটি আর্কেড গেমেই অন্তত একবার খেলেছেন।' },
  { id: 'streak_3', title: 'ধারাবাহিক পর্যবেক্ষক (3-Day Streak)', description: 'টানা ৩ দিন আর্কেডে খেলেছেন।' },
  { id: 'streak_7', title: 'অমলিন সাধক (7-Day Streak)', description: 'টানা ৭ দিন আর্কেডে খেলেছেন — সত্যিকারের নিয়মিত পর্যবেক্ষক!' },
  { id: 'snake3d_gold', title: 'মাঠ সাপ মাস্টার (Field Snake Master)', description: 'ফিল্ড স্নেক ৩ডিতে ১০০+ পয়েন্ট সংগ্রহ করেছেন।' },
  { id: 'triangle_master', title: 'রোগ ত্রিভুজ বিশেষজ্ঞ (Triangle Expert)', description: 'রোগের ত্রিভুজ ৩ডিতে ১২০+ পয়েন্ট অর্জন করেছেন।' },
  { id: 'patch_master', title: 'যন্ত্রাংশ শিকারি (Parts Hunter)', description: 'ভাঙা অংশ মেলান ৩ডিতে ১২০+ পয়েন্ট অর্জন করেছেন।' },
  { id: 'all_3d', title: '৩ডি চ্যাম্পিয়ন (3D Champion)', description: 'তিনটি ৩ডি মিনি-গেমেই অন্তত একবার খেলেছেন।' },
];

export interface ArcadeState {
  bestScores: Partial<Record<ArcadeGameId, number>>;
  playedGames: ArcadeGameId[];
  unlocked: string[];
  streak: number;
  lastPlayedDay: string | null; // YYYY-MM-DD
}

const DEFAULT_STATE: ArcadeState = {
  bestScores: {},
  playedGames: [],
  unlocked: [],
  streak: 0,
  lastPlayedDay: null,
};

// Use the device's local calendar day so Bangladesh players do not get UTC-midnight streak errors.
const localDayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const load = (): ArcadeState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...(JSON.parse(raw) as ArcadeState) };
  } catch {
    return DEFAULT_STATE;
  }
};

const save = (state: ArcadeState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable — ignore */
  }
};

/**
 * Subscribe-like hook. All components mounted in the same page share state via
 * a tiny event emitter so streak/score updates propagate instantly.
 */
const listeners = new Set<() => void>();
let cached: ArcadeState | null = null;

const getState = (): ArcadeState => {
  if (!cached) cached = load();
  return cached;
};

const setState = (updater: (prev: ArcadeState) => ArcadeState) => {
  const next = updater(getState());
  cached = next;
  save(next);
  listeners.forEach((l) => l());
};

/** Clear local arcade scores, streaks and unlocks without touching the learner profile. */
export function resetArcadeProgress(): void {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage unavailable */ }
  cached = { ...DEFAULT_STATE, bestScores: {}, playedGames: [], unlocked: [], streak: 0, lastPlayedDay: null };
  listeners.forEach((listener) => listener());
}

export function useArcade(): {
  state: ArcadeState;
  recordGameResult: (game: ArcadeGameId, score: number) => string[]; // returns newly unlocked achievement ids
} {
  const [state, setLocal] = useState<ArcadeState>(getState);

  useEffect(() => {
    const listener = () => setLocal(getState());
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const recordGameResult = (game: ArcadeGameId, score: number): string[] => {
    const prev = getState();
    const newlyUnlocked: string[] = [];

    // Streak logic
    const today = localDayKey();
    let streak = prev.streak;
    let lastPlayedDay = prev.lastPlayedDay;
    if (lastPlayedDay !== today) {
      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yesterday = localDayKey(yesterdayDate);
      streak = lastPlayedDay === yesterday ? streak + 1 : 1;
      lastPlayedDay = today;
    } else if (streak === 0) {
      streak = 1;
    }

    const playedGames = prev.playedGames.includes(game) ? prev.playedGames : [...prev.playedGames, game];
    const bestScores = {
      ...prev.bestScores,
      [game]: Math.max(prev.bestScores[game] ?? 0, score),
    };

    const candidateIds = new Set<string>(prev.unlocked);
    const tryUnlock = (id: string) => {
      if (!candidateIds.has(id)) {
        candidateIds.add(id);
        newlyUnlocked.push(id);
      }
    };

    tryUnlock('first_game');
    if (game === 'quiz' && score >= 10) tryUnlock('perfect_quiz');
    if (game === 'match' && score >= 6) tryUnlock('match_expert');
    if (game === 'snake3d' && score >= 100) tryUnlock('snake3d_gold');
    if (game === 'triangle3d' && score >= 120) tryUnlock('triangle_master');
    if (game === 'patch3d' && score >= 120) tryUnlock('patch_master');
    const games3d: ArcadeGameId[] = ['snake3d', 'triangle3d', 'patch3d'];
    if (games3d.every((id) => playedGames.includes(id))) tryUnlock('all_3d');
    if (QUICK_GAME_IDS.every((id) => playedGames.includes(id))) tryUnlock('all_games');
    if (ALL_ARCADE_GAME_IDS.every((id) => playedGames.includes(id))) tryUnlock('all_arcade_games');
    if (streak >= 3) tryUnlock('streak_3');
    if (streak >= 7) tryUnlock('streak_7');

    queueGameResult(game, score);
    newlyUnlocked.forEach(queueAchievement);

    setState(() => ({
      bestScores,
      playedGames,
      unlocked: Array.from(candidateIds),
      streak,
      lastPlayedDay,
    }));

    return newlyUnlocked;
  };

  return { state, recordGameResult };
}
