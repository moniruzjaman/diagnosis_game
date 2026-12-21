// Server-only persistence helpers for the KrishiAI Diagnosis Game Hub.
// All database writes use SUPABASE_SERVICE_ROLE_KEY on Vercel server functions;
// never import this module from browser code. No profile/PII is persisted.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type DbGameId =
  | 'scout' | 'doctor' | 'farmer'
  | 'quiz' | 'match' | 'hunt' | 'sort'
  | 'snake3d' | 'triangle3d' | 'patch3d';

export interface DbSession {
  id: string;
  created_at: string;
  last_activity_at: string;
  language: 'bn' | 'en';
  game_version: string;
}

export interface GameResultInput {
  client_result_id: string;
  game_id: DbGameId;
  score: number;
  max_score?: number;
  completed?: boolean;
  passed?: boolean | null;
  duration_seconds?: number;
  skill_summary?: unknown[];
  metadata?: Record<string, unknown>;
}

export interface JourneyProgressInput {
  stage_id: 'scout' | 'doctor' | 'farmer';
  done: boolean;
  best_score: number;
  plays: number;
  last_at?: string | null;
}

const MAX_METADATA_BYTES = 2048;
const SENSITIVE_KEY = /(name|email|phone|address|ip|user.?agent|device|fingerprint|latitude|longitude|password|token|location|free.?text)/i;
const GAME_IDS: DbGameId[] = [
  'scout', 'doctor', 'farmer', 'quiz', 'match', 'hunt', 'sort',
  'snake3d', 'triangle3d', 'patch3d',
];

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (client) return client;
  const url = process.env.SUPABASE_URL?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export function isConfigured(): boolean {
  return getClient() !== null;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function sanitizeMetadata(metadata?: Record<string, unknown>): Record<string, unknown> {
  if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) return {};
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (SENSITIVE_KEY.test(key)) continue;
    const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 48);
    if (!safeKey) continue;
    if (typeof value === 'string') cleaned[safeKey] = value.slice(0, 120);
    else if (typeof value === 'number' && Number.isFinite(value)) cleaned[safeKey] = value;
    else if (typeof value === 'boolean' || value === null) cleaned[safeKey] = value;
    else if (Array.isArray(value)) cleaned[safeKey] = value.slice(0, 20).map(v =>
      typeof v === 'string' ? v.slice(0, 80) : typeof v === 'number' || typeof v === 'boolean' ? v : null
    );
  }
  const raw = JSON.stringify(cleaned);
  return raw.length <= MAX_METADATA_BYTES ? cleaned : { truncated: true };
}

/** Creates a pseudonymous session. The returned UUID is not an account identity. */
export async function createSession(language: 'bn' | 'en', gameVersion = '1.0.0'): Promise<string | null> {
  const supabase = getClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('dg_sessions')
      .insert([{ language, game_version: gameVersion.slice(0, 40) }])
      .select('id')
      .single();
    return !error && data ? (data as Pick<DbSession, 'id'>).id : null;
  } catch {
    return null;
  }
}

export async function touchSession(sessionId: string): Promise<void> {
  const supabase = getClient();
  if (!supabase || !isUuid(sessionId)) return;
  try {
    await supabase.from('dg_sessions')
      .update({ last_activity_at: new Date().toISOString() }).eq('id', sessionId);
  } catch { /* best effort */ }
}

export async function logPhaseEvent(
  sessionId: string,
  phase: string,
  eventType: string,
  metadata?: Record<string, unknown>,
  gameId?: DbGameId
): Promise<boolean> {
  const supabase = getClient();
  if (!supabase || !isUuid(sessionId) || !/^[a-z0-9_]{1,48}$/.test(eventType)) return false;
  try {
    const { error } = await supabase.from('dg_game_events').insert([{
      session_id: sessionId,
      game_id: gameId ?? null,
      phase: /^[a-z0-9_]{1,40}$/.test(phase) ? phase : null,
      event_type: eventType,
      metadata: sanitizeMetadata(metadata),
    }]);
    return !error;
  } catch { return false; }
}

export async function recordGameResult(sessionId: string, result: GameResultInput): Promise<boolean> {
  const supabase = getClient();
  if (!supabase || !isUuid(sessionId) || !isUuid(result.client_result_id) || !GAME_IDS.includes(result.game_id)) return false;
  try {
    const { error } = await supabase.from('dg_game_results').upsert([{
      session_id: sessionId,
      client_result_id: result.client_result_id,
      game_id: result.game_id,
      score: Math.max(0, Math.round(Number(result.score) || 0)),
      max_score: result.max_score == null ? null : Math.max(1, Math.round(result.max_score)),
      completed: result.completed !== false,
      passed: result.passed ?? null,
      duration_seconds: result.duration_seconds == null ? null : Math.max(0, Math.min(86400, Math.round(result.duration_seconds))),
      skill_summary: Array.isArray(result.skill_summary) ? result.skill_summary.slice(0, 20) : [],
      metadata: sanitizeMetadata(result.metadata),
    }], { onConflict: 'session_id,client_result_id' });
    return !error;
  } catch { return false; }
}

export async function recordAchievementUnlock(
  sessionId: string, achievementId: string, gameId?: DbGameId
): Promise<boolean> {
  const supabase = getClient();
  if (!supabase || !isUuid(sessionId) || !/^[a-z0-9_]{1,64}$/.test(achievementId)) return false;
  try {
    const { error } = await supabase.from('dg_achievement_unlocks').upsert([{
      session_id: sessionId, achievement_id: achievementId, game_id: gameId ?? null,
    }], { onConflict: 'session_id,achievement_id', ignoreDuplicates: true });
    return !error;
  } catch { return false; }
}

export async function saveJourneyProgress(
  sessionId: string, progress: JourneyProgressInput
): Promise<boolean> {
  const supabase = getClient();
  if (!supabase || !isUuid(sessionId)) return false;
  try {
    const { error } = await supabase.from('dg_journey_progress').upsert([{
      session_id: sessionId,
      stage_id: progress.stage_id,
      done: !!progress.done,
      best_score: Math.max(0, Math.min(100, Math.round(progress.best_score))),
      plays: Math.max(0, Math.round(progress.plays)),
      last_at: progress.last_at ?? null,
      updated_at: new Date().toISOString(),
    }], { onConflict: 'session_id,stage_id' });
    return !error;
  } catch { return false; }
}

export async function recordGameRating(
  sessionId: string, rating: number, category: 'overall' | 'usability' | 'learning_value' | 'performance' = 'overall'
): Promise<boolean> {
  const supabase = getClient();
  if (!supabase || !isUuid(sessionId) || !Number.isInteger(rating) || rating < 1 || rating > 5) return false;
  try {
    const { error } = await supabase.from('dg_game_ratings').upsert([{
      session_id: sessionId, rating, category,
    }], { onConflict: 'session_id,category' });
    return !error;
  } catch { return false; }
}

export interface PhaseStats {
  phase: string;
  total_events: number;
  hint_requests: number;
  answers: number;
  errors: number;
}

export async function getPhaseStats(): Promise<PhaseStats[] | null> {
  const supabase = getClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('dg_game_events')
      .select('phase, event_type').not('phase', 'is', null)
      .order('created_at', { ascending: false }).limit(50000);
    if (error || !data) return null;
    const stats = new Map<string, PhaseStats>();
    for (const row of data) {
      const phase = row.phase as string;
      let entry = stats.get(phase);
      if (!entry) {
        entry = { phase, total_events: 0, hint_requests: 0, answers: 0, errors: 0 };
        stats.set(phase, entry);
      }
      entry.total_events += 1;
      if (row.event_type === 'hint_request') entry.hint_requests += 1;
      else if (row.event_type === 'answer_submit') entry.answers += 1;
      else if (row.event_type === 'error') entry.errors += 1;
    }
    return Array.from(stats.values());
  } catch { return null; }
}
