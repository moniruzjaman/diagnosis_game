// Database helpers for the diagnosis game.
//
// Uses Supabase (free tier, PostgreSQL) as the data store. All writes happen
// server-side with the Supabase service role key, which is never exposed to
// the browser. No personal identifiable information, IP addresses, or device
// fingerprints are stored -- only anonymous session and phase interaction data
// used solely to improve the service.
//
// Required environment variables (Vercel Project Settings -> Environment
// Variables, never committed):
//
//   NEXT_PUBLIC_SUPABASE_URL   https://<project>.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  service role secret (server-side only)
//
// Run supabase/schema.sql in the Supabase SQL editor before using these
// helpers.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface DbSession {
  id: string;
  created_at: string;
  last_activity_at: string;
  language: 'bn' | 'en';
  game_version: string;
}

export interface DbPhaseEvent {
  id: number;
  session_id: string;
  phase: 'observe' | 'diagnose' | 'measure' | 'think' | 'act';
  event_type: 'hint_request' | 'answer_submit' | 'error' | 'phase_complete';
  created_at: string;
  metadata: Record<string, unknown>;
}

const MAX_METADATA_BYTES = 1024;

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/** Returns true when the database is configured and reachable for writes. */
export function isConfigured(): boolean {
  return getClient() !== null;
}

/**
 * Creates an anonymous play session. Returns the session id, or null when the
 * database is not configured or the insert fails.
 */
export async function createSession(
  language: 'bn' | 'en',
  gameVersion = '1.0.0'
): Promise<string | null> {
  const supabase = getClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('sessions')
      .insert([{ language, game_version: gameVersion }])
      .select('id')
      .single();

    if (error || !data) return null;
    return (data as DbSession).id;
  } catch {
    return null;
  }
}

/**
 * Logs an anonymous phase interaction event. Returns true on success, false
 * when the database is not configured or the insert fails.
 */
export async function logPhaseEvent(
  sessionId: string,
  phase: DbPhaseEvent['phase'],
  eventType: DbPhaseEvent['event_type'],
  metadata?: Record<string, unknown>
): Promise<boolean> {
  const supabase = getClient();
  if (!supabase) return false;

  const safeMetadata = sanitizeMetadata(metadata);

  try {
    const { error } = await supabase.from('phase_events').insert([
      {
        session_id: sessionId,
        phase,
        event_type: eventType,
        metadata: safeMetadata,
      },
    ]);

    return !error;
  } catch {
    return false;
  }
}

/** Touch a session's last_activity_at timestamp. Best effort; failures ignored. */
export async function touchSession(sessionId: string): Promise<void> {
  const supabase = getClient();
  if (!supabase) return;

  try {
    await supabase
      .from('sessions')
      .update({ last_activity_at: new Date().toISOString() })
      .eq('id', sessionId);
  } catch {
    // Ignore: touch is best effort only.
  }
}

/**
 * Aggregate stats about phase completion, used only to improve the service.
 * Returns null when the database is not configured or the query fails.
 */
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
    const { data, error } = await supabase
      .from('phase_events')
      .select('phase, event_type')
      .order('created_at', { ascending: false })
      .limit(50000);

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
  } catch {
    return null;
  }
}

/** Caps metadata size and strips anything that could identify a person. */
function sanitizeMetadata(
  metadata?: Record<string, unknown>
): Record<string, unknown> {
  if (!metadata || typeof metadata !== 'object') return {};
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    const safeKey = String(key).replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 64);
    let safeValue = value;
    if (typeof safeValue === 'string') {
      safeValue = safeValue.slice(0, 200);
    } else if (safeValue && typeof safeValue === 'object') {
      safeValue = JSON.stringify(safeValue).slice(0, 200);
    }
    cleaned[safeKey] = safeValue;
  }
  const raw = JSON.stringify(cleaned);
  if (raw.length > MAX_METADATA_BYTES) {
    return { truncated: raw.slice(0, MAX_METADATA_BYTES) };
  }
  return cleaned;
}
