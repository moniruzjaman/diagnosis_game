import { useEffect, useState } from 'react';

// --- Arcade engagement store: daily streaks, best scores & arcade achievements (localStorage) ---

const STORAGE_KEY = 'smartfarmer_arcade_v1';

export type ArcadeGameId = 'quiz' | 'match' | 'hunt' | 'sort';

export interface ArcadeAchievement {
  id: string;
  title: string;
  description: string;
}

export const ARCADE_ACHIEVEMENTS: ArcadeAchievement[] = [
  { id: 'first_game', title: 'খেলার সূচনা (First Harvest)', description: 'আর্কেডের প্রথম মিনি-গেমটি খেলেছেন।' },
  { id: 'perfect_quiz', title: 'জ্ঞানী কৃষক (Quiz Master)', description: 'ক্রপ কুইকফায়ারে ১০/১০ সঠিক উত্তর দিয়েছেন।' },
  { id: 'match_expert', title: 'তীক্ষ্ণ চোখ (Match Wizard)', description: 'লক্ষণ-কারণ মিলানে ৬ জোড়া কম সম্বরণে মেলাতে পেরেছেন।' },
  { id: 'all_games', title: 'আর্কেড চ্যাম্পিয়ন (Arcade Champion)', description: 'চারটি মিনি-গেমেই অন্তত একবার খেলেছেন।' },
  { id: 'streak_3', title: 'ধারাবাহিক পর্যবেক্ষক (3-Day Streak)', description: 'টানা ৩ দিন আর্কেডে খেলেছেন।' },
  { id: 'streak_7', title: 'অমলিন সাধক (7-Day Streak)', description: 'টানা ৭ দিন আর্কেডে খেলেছেন — সত্যিকারের নিয়মিত পর্যবেক্ষক!' },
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

const todayKey = () => new Date().toISOString().slice(0, 10);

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
    const today = todayKey();
    let streak = prev.streak;
    let lastPlayedDay = prev.lastPlayedDay;
    if (lastPlayedDay !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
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
    if (playedGames.length >= 4) tryUnlock('all_games');
    if (streak >= 3) tryUnlock('streak_3');
    if (streak >= 7) tryUnlock('streak_7');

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
