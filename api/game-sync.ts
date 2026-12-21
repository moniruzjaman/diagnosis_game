import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  createSession,
  logPhaseEvent,
  recordAchievementUnlock,
  recordGameRating,
  recordGameResult,
  saveJourneyProgress,
  type DbGameId,
} from './_db';

type SyncAction = 'create_session' | 'game_result' | 'achievement' | 'journey' | 'event' | 'rating';

const rateBuckets = new Map<string, { start: number; count: number }>();
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const GAME_IDS: DbGameId[] = [
  'scout', 'doctor', 'farmer', 'quiz', 'match', 'hunt', 'sort',
  'snake3d', 'triangle3d', 'patch3d',
];

function allowRequest(req: VercelRequest): boolean {
  // IP is used transiently for throttling only; it is never written to Supabase.
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(',')[0])?.trim() || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start > 60_000) {
    rateBuckets.set(ip, { start: now, count: 1 });
    return true;
  }
  if (bucket.count >= 60) return false;
  bucket.count += 1;
  return true;
}

function validSession(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}

function validGame(value: unknown): value is DbGameId {
  return typeof value === 'string' && GAME_IDS.includes(value as DbGameId);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!allowRequest(req)) return res.status(429).json({ error: 'Too many requests. Please retry shortly.' });

  const body = req.body && typeof req.body === 'object' ? req.body as Record<string, unknown> : {};
  const action = body.action as SyncAction;

  try {
    if (action === 'create_session') {
      const language = body.language === 'en' ? 'en' : 'bn';
      const sessionId = await createSession(language, typeof body.gameVersion === 'string' ? body.gameVersion : '1.0.0');
      if (!sessionId) return res.status(503).json({ error: 'Game sync is not configured' });
      return res.status(201).json({ sessionId });
    }

    const sessionId = body.sessionId;
    if (!validSession(sessionId)) return res.status(400).json({ error: 'A valid sessionId is required' });

    if (action === 'game_result') {
      const result = body.result as Record<string, unknown> | undefined;
      if (!result || !validGame(result.game_id) || !UUID_RE.test(String(result.client_result_id ?? ''))) {
        return res.status(400).json({ error: 'Invalid game result' });
      }
      const ok = await recordGameResult(sessionId, {
        client_result_id: String(result.client_result_id),
        game_id: result.game_id,
        score: Number(result.score) || 0,
        max_score: result.max_score == null ? undefined : Number(result.max_score),
        completed: result.completed !== false,
        passed: typeof result.passed === 'boolean' ? result.passed : null,
        duration_seconds: result.duration_seconds == null ? undefined : Number(result.duration_seconds),
        skill_summary: Array.isArray(result.skill_summary) ? result.skill_summary.slice(0, 20) : [],
        metadata: result.metadata && typeof result.metadata === 'object' ? result.metadata as Record<string, unknown> : {},
      });
      return ok ? res.status(200).json({ ok: true }) : res.status(422).json({ error: 'Could not save game result' });
    }

    if (action === 'achievement') {
      const achievementId = body.achievementId;
      const gameId = body.gameId;
      if (typeof achievementId !== 'string' || !/^[a-z0-9_]{1,64}$/.test(achievementId) || (gameId != null && !validGame(gameId))) {
        return res.status(400).json({ error: 'Invalid achievement' });
      }
      const ok = await recordAchievementUnlock(sessionId, achievementId, gameId as DbGameId | undefined);
      return ok ? res.status(200).json({ ok: true }) : res.status(422).json({ error: 'Could not save achievement' });
    }

    if (action === 'journey') {
      const p = body.progress as Record<string, unknown> | undefined;
      if (!p || !['scout', 'doctor', 'farmer'].includes(String(p.stage_id))) return res.status(400).json({ error: 'Invalid journey progress' });
      const ok = await saveJourneyProgress(sessionId, {
        stage_id: p.stage_id as 'scout' | 'doctor' | 'farmer',
        done: p.done === true,
        best_score: Number(p.best_score) || 0,
        plays: Number(p.plays) || 0,
        last_at: typeof p.last_at === 'string' ? p.last_at : null,
      });
      return ok ? res.status(200).json({ ok: true }) : res.status(422).json({ error: 'Could not save journey progress' });
    }

    if (action === 'event') {
      if (typeof body.eventType !== 'string') return res.status(400).json({ error: 'Invalid event' });
      const ok = await logPhaseEvent(
        sessionId,
        typeof body.phase === 'string' ? body.phase : '',
        body.eventType,
        body.metadata && typeof body.metadata === 'object' ? body.metadata as Record<string, unknown> : {},
        body.gameId == null ? undefined : (validGame(body.gameId) ? body.gameId : undefined),
      );
      return ok ? res.status(200).json({ ok: true }) : res.status(422).json({ error: 'Could not save event' });
    }

    if (action === 'rating') {
      const rating = Number(body.rating);
      const category = body.category;
      if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !['overall', 'usability', 'learning_value', 'performance'].includes(String(category))) {
        return res.status(400).json({ error: 'Invalid rating' });
      }
      const ok = await recordGameRating(sessionId, rating, category as 'overall' | 'usability' | 'learning_value' | 'performance');
      return ok ? res.status(200).json({ ok: true }) : res.status(422).json({ error: 'Could not save rating' });
    }

    return res.status(400).json({ error: 'Unknown sync action' });
  } catch {
    return res.status(500).json({ error: 'Game sync request failed' });
  }
}
