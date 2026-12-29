/**
 * src/journey.ts — ধানের ডাক্তার যাত্রা (Rice Doctor Journey)
 *
 * Cross-game progression shared by the hub and its four core learning stages:
 *   ধাপ ১  গোয়েন্দা   — ধানের মাঠ গোয়েন্দা   (spot symptoms in the field)
 *   ধাপ ২  পার্থক্য নির্ণয় — ফসল ডাক্তার উইজার্ড (multi-crop field-guide reasoning)
 *   ধাপ ৩  ধান নির্ণয়     — ধানের ডাক্তার সিমুলেশন (CABI 5-step diagnosis)
 *   ধাপ ৪  ব্যবস্থাপনা     — স্মার্ট কৃষক ৩.০ (season-long management)
 * Finishing all four earns the ধানের ডাক্তার (Rice Doctor) learning-path title.
 *
 * State lives in localStorage as a convenience for this browser only. It is
 * user-editable and is not a secure certificate or verified achievement.
 * The parent shell validates iframe origin, source window and pass criteria.
 * No stage is ever locked — the journey recommends an order but every game
 * stays freely playable.
 */

export type JourneyGameId = 'scout' | 'wizard' | 'doctor' | 'farmer';

export interface StageProgress {
  done: boolean;
  bestScore: number;
  plays: number;
  lastAt: string | null;
}

export interface JourneyState {
  v: 1;
  stages: Record<JourneyGameId, StageProgress>;
}

export const JOURNEY_KEY = 'krishi-journey-v1';

export interface JourneyStageDef {
  id: JourneyGameId;
  /** GameTab in App.tsx this stage launches. */
  tab: 'diagnosis' | 'farmer' | 'anything' | 'wizard';
  step: string;
  /** The skill the player practises at this stage. */
  skill: string;
  /** Role label shown on the path nodes. */
  short: string;
  title: string;
  detail: string;
}

export const JOURNEY_STAGES: JourneyStageDef[] = [
  {
    id: 'scout',
    tab: 'anything',
    step: '১',
    skill: 'দেখা ও চেনা',
    short: 'গোয়েন্দা',
    title: 'ধানের মাঠ গোয়েন্দা',
    detail: 'মাঠের দৃশ্যমান আলামত দেখে রোগ ও পোকার সমস্যা শনাক্ত করার অনুশীলন।',
  },
  {
    id: 'wizard',
    tab: 'wizard',
    step: '২',
    skill: 'পার্থক্যমূলক নির্ণয়',
    short: 'ফসল ডাক্তার',
    title: 'ফসল ডাক্তার উইজার্ড',
    detail: '১২ ফসলের মাঠ-নোটে লক্ষণ, আক্রান্ত অংশ, বিস্তার ও সম্ভাব্য কারণ মিলিয়ে পার্থক্যমূলক নির্ণয় অনুশীলন।',
  },
  {
    id: 'doctor',
    tab: 'diagnosis',
    step: '৩',
    skill: 'ধানের রোগ নির্ণয়',
    short: 'ধানের ডাক্তার',
    title: 'ধানের ডাক্তার সিমুলেশন',
    detail: 'CABI ৫-ধাপ প্রোটোকলে ধানের রোগ নির্ণয় — দেখা, বোঝা, মাপা, বিশ্লেষণ ও ব্যবস্থা।',
  },
  {
    id: 'farmer',
    tab: 'farmer',
    step: '৪',
    skill: 'ব্যবস্থাপনা',
    short: 'ব্যবস্থাপনা',
    title: 'স্মার্ট কৃষক ৩.০',
    detail: 'পুরো মৌসুমের কৃষি ব্যবস্থাপনা, বাজেট ও সিদ্ধান্তের ফলাফল অনুশীলন।',
  },
];

export const JOURNEY_STAGE_MAP: Record<JourneyGameId, JourneyStageDef> =
  JOURNEY_STAGES.reduce((map, stage) => ({ ...map, [stage.id]: stage }), {} as Record<JourneyGameId, JourneyStageDef>);

const emptyProgress = (): StageProgress => ({ done: false, bestScore: 0, plays: 0, lastAt: null });

const emptyState = (): JourneyState => ({
  v: 1,
  stages: { scout: emptyProgress(), wizard: emptyProgress(), doctor: emptyProgress(), farmer: emptyProgress() },
});

const STAGE_IDS: JourneyGameId[] = ['scout', 'wizard', 'doctor', 'farmer'];

export function loadJourney(): JourneyState {
  try {
    const raw = localStorage.getItem(JOURNEY_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<JourneyState> | null;
    if (!parsed || parsed.v !== 1 || !parsed.stages) return emptyState();
    const state = emptyState();
    for (const id of STAGE_IDS) {
      const p = parsed.stages[id];
      if (p && typeof p === 'object') {
        state.stages[id] = {
          done: !!p.done,
          bestScore: Math.min(100, Math.max(0, Math.round(Number(p.bestScore) || 0))),
          plays: Math.max(0, Math.round(Number(p.plays) || 0)),
          lastAt: typeof p.lastAt === 'string' ? p.lastAt : null,
        };
      }
    }
    return state;
  } catch {
    return emptyState();
  }
}

function saveJourney(state: JourneyState): void {
  try {
    localStorage.setItem(JOURNEY_KEY, JSON.stringify(state));
  } catch {
    /* private mode — progress simply won't persist */
  }
}

/** Record a stage completion (or replay). Keeps the best score. Returns the new state. */
export function recordStage(id: JourneyGameId, score: number, passed: boolean): JourneyState {
  const current = loadJourney();
  if (!passed) return current;
  const prev = current.stages[id] ?? emptyProgress();
  const best = Math.max(prev.bestScore, Math.min(100, Math.max(0, Math.round(Number(score) || 0))));
  const next: JourneyState = {
    v: 1,
    stages: {
      ...current.stages,
      [id]: { done: true, bestScore: best, plays: prev.plays + 1, lastAt: new Date().toISOString() },
    },
  };
  saveJourney(next);
  return next;
}

export function completedCount(state: JourneyState): number {
  return STAGE_IDS.filter((id) => state.stages[id].done).length;
}

export function totalXP(state: JourneyState): number {
  return STAGE_IDS.reduce((sum, id) => sum + (state.stages[id].done ? state.stages[id].bestScore : 0), 0);
}

/** First unfinished stage in the recommended order, or null when all are done. */
export function nextStage(state: JourneyState): JourneyStageDef | null {
  return JOURNEY_STAGES.find((stage) => !state.stages[stage.id].done) ?? null;
}

export function isRiceDoctor(state: JourneyState): boolean {
  return completedCount(state) === STAGE_IDS.length;
}

export type JourneyLevelId = 'field_scout' | 'agronomist' | 'rice_doctor';

export interface JourneyLevel {
  id: JourneyLevelId;
  label: string;
  description: string;
}

/**
 * Derived (never stored in krishi-journey-v1) learner level label.
 * মাঠ গোয়েন্দা (Field Scout) → কৃষি বিশেষজ্ঞ (Agronomist) → ধানের ডাক্তার (Rice Doctor),
 * computed from completed stages and accumulated XP so the label always
 * agrees with the saved journey state.
 */
export function journeyLevel(state: JourneyState): JourneyLevel {
  const done = completedCount(state);
  const xp = totalXP(state);
  if (done >= STAGE_IDS.length) {
    return {
      id: 'rice_doctor',
      label: 'ধানের ডাক্তার (Rice Doctor)',
      description: 'চারটি অনুশীলন ধাপই সম্পন্ন — পূর্ণ শেখার পথ সম্পন্ন।',
    };
  }
  if (done >= 2 || xp >= 200) {
    return {
      id: 'agronomist',
      label: 'কৃষি বিশেষজ্ঞ (Agronomist)',
      description: 'দুই ধাপ সম্পন্ন বা ২০০ XP অতিক্রম — মাঠে স্বচ্ছন্দ অনুশীলনকারী।',
    };
  }
  return {
    id: 'field_scout',
    label: 'মাঠ গোয়েন্দা (Field Scout)',
    description: 'শেখার যাত্রা শুরু হয়েছে — মাঠ পর্যবেক্ষণ অনুশীলন চলছে।',
  };
}

/** Utility for tests/debugging — clears all journey progress. */
export function resetJourney(): void {
  try {
    localStorage.removeItem(JOURNEY_KEY);
  } catch {
    /* ignore */
  }
}
