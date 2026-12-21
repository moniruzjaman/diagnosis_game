// Local-first, privacy-minimised sync bridge. Guest play never waits for the network.
const SESSION_KEY = 'krishi-game-sync-session-v1';
const QUEUE_KEY = 'krishi-game-sync-queue-v1';
const MAX_QUEUE = 120;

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
    const response = await fetch('/api/game-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    return { ok: response.ok, data };
  } catch { return { ok: false }; }
}

async function getSessionId(): Promise<string | null> {
  try {
    const cached = localStorage.getItem(SESSION_KEY);
    if (cached && /^[0-9a-f-]{36}$/i.test(cached)) return cached;
    const result = await post({ action: 'create_session', language: document.documentElement.lang === 'en' ? 'en' : 'bn', gameVersion: '1.0.0' });
    const sessionId = result.data?.sessionId;
    if (!result.ok || typeof sessionId !== 'string') return null;
    localStorage.setItem(SESSION_KEY, sessionId);
    return sessionId;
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
    const sessionId = await getSessionId();
    if (!sessionId) return;
    let queue = readQueue();
    while (queue.length && navigator.onLine) {
      const item = queue[0];
      const result = await post({ action: item.action, sessionId, ...item.payload });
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
