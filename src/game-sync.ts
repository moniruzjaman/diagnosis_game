// Local-first, privacy-minimised sync bridge. Guest play never waits for the network.
const SESSION_KEY = 'krishi-game-sync-session-v1';
const SESSION_TOKEN_KEY = 'krishi-game-sync-token-v1';
const SESSION_FAIL_KEY = 'krishi-game-sync-session-fail-at-v1';
const QUEUE_KEY = 'krishi-game-sync-queue-v1';
const MAX_QUEUE = 120;
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const FUNCTION_URL = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/game-sync` : null;

type QueueAction = 'game_result' | 'achievement' | 'journey' | 'event' | 'rating';
interface QueueItem { id: string; action: QueueAction; payload: Record<string, unknown>; createdAt: number }

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function readQueue(): QueueItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((x) => x && typeof x.id === 'string' && typeof x.action === 'string').slice(-MAX_QUEUE) : [];
  } catch { return []; }
}

function writeQueue(queue: QueueItem[]): void {
  try { localStorage.setItem(QUEUE_KEY, JSON.stringify(queue.slice(-MAX_QUEUE))); } catch { /* local play continues */ }
}

function enqueue(action: QueueAction, payload: Record<string, unknown>): void {
  const queue = readQueue();
  queue.push({ id: uuid(), action, payload, createdAt: Date.now() });
  writeQueue(queue);
  void flushGameSync();
}

let flushing: Promise<void> | null = null;

async function post(body: Record<string, unknown>): Promise<{ ok: boolean; data?: Record<string, unknown> }> {
  try {
    if (!FUNCTION_URL || !SUPABASE_KEY) return { ok: false };
    const response = await fetch(FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, data };
  } catch { return { ok: false }; }
}

async function getSessionToken(): Promise<string | null> {
  try {
    const cachedToken = localStorage.getItem(SESSION_TOKEN_KEY);
    const cachedId = localStorage.getItem(SESSION_KEY);
    if (cachedToken && cachedId && /^[0-9a-f-]{36}$/i.test(cachedId)) return cachedToken;
    // When session creation fails (offline, or the origin is not yet
    // allow-listed by the edge function's CORS) the server still inserts a
    // session row on every retry attempt. Back off for a minute so one
    // round of gameplay cannot spam orphan sessions.
    const failedAt = Number(localStorage.getItem(SESSION_FAIL_KEY) || 0);
    if (Date.now() - failedAt < 60_000) return null;
    const result = await post({ action: 'create_session', language: document.documentElement.lang === 'en' ? 'en' : 'bn', gameVersion: '1.0.0' });
    const sessionId = result.data?.sessionId;
    const sessionToken = result.data?.sessionToken;
    if (!result.ok || typeof sessionId !== 'string' || typeof sessionToken !== 'string') {
      localStorage.setItem(SESSION_FAIL_KEY, String(Date.now()));
      return null;
    }
    localStorage.removeItem(SESSION_FAIL_KEY);
    localStorage.setItem(SESSION_KEY, sessionId);
    localStorage.setItem(SESSION_TOKEN_KEY, sessionToken);
    return sessionToken;
  } catch { return null; }
}

export function queueGameResult(gameId: string, score: number): void {
  enqueue('game_result', {
    result: {
      client_result_id: uuid(),
      game_id: gameId,
      score: Math.max(0, Math.round(Number(score) || 0)),
      completed: true,
    },
  });
}

export function queueAchievement(achievementId: string): void {
  enqueue('achievement', { achievementId });
}

export function queueJourneyProgress(progress: {
  stage_id: 'scout' | 'doctor' | 'farmer';
  done: boolean;
  best_score: number;
  plays: number;
  last_at: string | null;
}): void {
  enqueue('journey', { progress });
}

export function queueGameRating(rating: number, category = 'overall'): void {
  enqueue('rating', { rating, category });
}

export async function flushGameSync(): Promise<void> {
  if (flushing || typeof navigator === 'undefined' || !navigator.onLine) return;
  flushing = (async () => {
    const sessionToken = await getSessionToken();
    if (!sessionToken) return;
    let queue = readQueue();
    while (queue.length && navigator.onLine) {
      const item = queue[0];
      const result = await post({ action: item.action, sessionToken, ...item.payload });
      if (!result.ok) break;
      queue = queue.filter((entry) => entry.id !== item.id);
      writeQueue(queue);
    }
  })().finally(() => { flushing = null; });
  await flushing;
}

export function initializeGameSync(): () => void {
  const flush = () => { void flushGameSync(); };
  window.addEventListener('online', flush);
  flush();
  return () => window.removeEventListener('online', flush);
}

/** Reuse the pseudonymous signed session for the separate moderated-review endpoint. */
export async function getGameSessionToken(): Promise<string | null> {
  return getSessionToken();
}
