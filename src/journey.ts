/**
 * Backward-compatible learner journey.
 *
 * The four core stages keep their original IDs and pass criteria. Arcade
 * engagement remains in arcade/store.ts; a game being played is not a core
 * learning-stage completion and does not award journey XP.
 */
import { HUB_GAMES, type JourneyStageId, type GameLaunchTab } from './game-catalog';

export type JourneyGameId = JourneyStageId;

export interface StageProgress {
  done: boolean;
  bestScore: number;
  plays: number;
  lastAt: string | null;
}

export interface JourneyState {
  v: 2;
  stages: Record<JourneyGameId, StageProgress>;
}

export const JOURNEY_KEY = 'krishi-journey-v2';
export const LEGACY_JOURNEY_KEY = 'krishi-journey-v1';

export interface JourneyStageDef {
  id: JourneyGameId;
  tab: GameLaunchTab;
  step: string;
  skill: string;
  short: string;
  title: string;
  detail: string;
}

const STAGE_DETAILS: Record<JourneyGameId, Omit<JourneyStageDef, 'id' | 'tab' | 'title'>> = {
  scout: { step: '১', skill: 'দেখা ও চেনা', short: 'গোয়েন্দা', detail: 'মাঠের দৃশ্যমান আলামত দেখে রোগ ও পোকার সমস্যা শনাক্ত করার অনুশীলন।' },
  wizard: { step: '২', skill: 'পার্থক্যমূলক নির্ণয়', short: 'ফসল ডাক্তার', detail: '১২ ফসলের মাঠ-নোটে লক্ষণ, আক্রান্ত অংশ, বিস্তার ও সম্ভাব্য কারণ মিলিয়ে পার্থক্যমূলক নির্ণয় অনুশীলন।' },
  doctor: { step: '৩', skill: 'ধানের রোগ নির্ণয়', short: 'ধানের ডাক্তার', detail: 'CABI ৫-ধাপ প্রোটোকলে ধানের রোগ নির্ণয় — দেখা, বোঝা, মাপা, বিশ্লেষণ ও ব্যবস্থা।' },
  farmer: { step: '৪', skill: 'ব্যবস্থাপনা', short: 'ব্যবস্থাপনা', detail: 'পুরো মৌসুমের কৃষি ব্যবস্থাপনা, বাজেট ও সিদ্ধান্তের ফলাফল অনুশীলন।' },
};

const CORE_GAMES = HUB_GAMES.filter((game) => game.stageId);
export const JOURNEY_STAGES: JourneyStageDef[] = CORE_GAMES.map((game) => ({
  id: game.stageId!,
  tab: game.tab!,
  title: game.title,
  ...STAGE_DETAILS[game.stageId!],
}));

export const JOURNEY_STAGE_MAP = JOURNEY_STAGES.reduce((map, stage) => {
  map[stage.id] = stage;
  return map;
}, {} as Record<JourneyGameId, JourneyStageDef>);

const STAGE_IDS = JOURNEY_STAGES.map((stage) => stage.id);
const emptyProgress = (): StageProgress => ({ done: false, bestScore: 0, plays: 0, lastAt: null });
const emptyState = (): JourneyState => ({
  v: 2,
  stages: Object.fromEntries(STAGE_IDS.map((id) => [id, emptyProgress()])) as Record<JourneyGameId, StageProgress>,
});

function getStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function normalizeState(value: unknown): JourneyState | null {
  if (!value || typeof value !== 'object') return null;
  const parsed = value as { v?: unknown; stages?: unknown };
  if ((parsed.v !== 1 && parsed.v !== 2) || !parsed.stages || typeof parsed.stages !== 'object') return null;
  const state = emptyState();
  const stages = parsed.stages as Record<string, unknown>;
  for (const id of STAGE_IDS) {
    const item = stages[id];
    if (!item || typeof item !== 'object') continue;
    const progress = item as Partial<StageProgress>;
    state.stages[id] = {
      done: progress.done === true,
      bestScore: Math.min(100, Math.max(0, Math.round(Number(progress.bestScore) || 0))),
      plays: Math.max(0, Math.round(Number(progress.plays) || 0)),
      lastAt: typeof progress.lastAt === 'string' ? progress.lastAt : null,
    };
  }
  return state;
}

/** Load v2 progress, transparently migrating the original four-stage v1 record. */
export function loadJourney(): JourneyState {
  const storage = getStorage();
  if (!storage) return emptyState();
  // Treat each version independently: a damaged v2 value must not block
  // recovery from an intact v1 record left by an interrupted migration.
  try {
    const current = storage.getItem(JOURNEY_KEY);
    if (current) {
      const normalized = normalizeState(JSON.parse(current));
      if (normalized) return normalized;
    }
  } catch {
    // Fall through to the legacy copy if the current value is malformed.
  }
  try {
    const legacy = storage.getItem(LEGACY_JOURNEY_KEY);
    if (legacy) {
      const migrated = normalizeState(JSON.parse(legacy));
      if (migrated) {
        saveJourney(migrated);
        return migrated;
      }
    }
  } catch {
    // Corrupt or unavailable legacy storage must never prevent gameplay.
  }
  return emptyState();
}

function saveJourney(state: JourneyState): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(JOURNEY_KEY, JSON.stringify(state));
  } catch {
    // Private browsing / quota errors: gameplay remains available without persistence.
  }
}

/** Record only an explicitly passed core stage. Arcade plays are tracked elsewhere. */
export function recordStage(id: JourneyGameId, score: number, passed: boolean): JourneyState {
  const current = loadJourney();
  if (!passed) return current;
  const previous = current.stages[id] ?? emptyProgress();
  const bestScore = Math.max(previous.bestScore, Math.min(100, Math.max(0, Math.round(Number(score) || 0))));
  const next: JourneyState = {
    v: 2,
    stages: {
      ...current.stages,
      [id]: { done: true, bestScore, plays: previous.plays + 1, lastAt: new Date().toISOString() },
    },
  };
  saveJourney(next);
  return next;
}

export function completedCount(state: JourneyState): number {
  return STAGE_IDS.filter((id) => state.stages[id]?.done === true).length;
}

export function totalXP(state: JourneyState): number {
  return STAGE_IDS.reduce((sum, id) => sum + (state.stages[id]?.done ? state.stages[id].bestScore : 0), 0);
}

/** First unfinished core stage in the recommended order, or null when all are done. */
export function nextStage(state: JourneyState): JourneyStageDef | null {
  return JOURNEY_STAGES.find((stage) => !state.stages[stage.id]?.done) ?? null;
}

export function isRiceDoctor(state: JourneyState): boolean {
  return completedCount(state) === STAGE_IDS.length;
}

export type JourneyLevelId = 'field_scout' | 'agronomist' | 'rice_doctor';
export interface JourneyLevel { id: JourneyLevelId; label: string; description: string }

/** Derived learner level label; never stored as an achievement or credential. */
export function journeyLevel(state: JourneyState): JourneyLevel {
  const done = completedCount(state);
  const xp = totalXP(state);
  if (done >= STAGE_IDS.length) return {
    id: 'rice_doctor',
    label: 'ধানের ডাক্তার (Rice Doctor)',
    description: 'চারটি অনুশীলন ধাপই সম্পন্ন — পূর্ণ শেখার পথ সম্পন্ন।',
  };
  if (done >= 2 || xp >= 200) return {
    id: 'agronomist',
    label: 'কৃষি বিশেষজ্ঞ (Agronomist)',
    description: 'দুই ধাপ সম্পন্ন বা ২০০ XP অতিক্রম — মাঠে স্বচ্ছন্দ অনুশীলনকারী।',
  };
  return {
    id: 'field_scout',
    label: 'মাঠ গোয়েন্দা (Field Scout)',
    description: 'শেখার যাত্রা শুরু হয়েছে — মাঠ পর্যবেক্ষণ অনুশীলন চলছে।',
  };
}

/** Clear both schema versions so the next load cannot restore legacy progress. */
export function resetJourney(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(JOURNEY_KEY);
    storage.removeItem(LEGACY_JOURNEY_KEY);
  } catch {
    // Best effort only.
  }
}
