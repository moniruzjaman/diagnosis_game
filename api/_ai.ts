import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Shared helpers for the AI endpoints.
 *
 * Vercel skips files whose name starts with an underscore when it builds the
 * route table, so this module is bundled into ai-hint.ts and ai-qa.ts without
 * becoming an endpoint of its own.
 *
 * The endpoints are closed by default:
 *  - they only answer when ZAI_API_KEY and ZAI_BASE_URL are configured
 *  - cross origin callers are rejected unless ALLOWED_ORIGINS allows them
 *  - every caller supplied value is allow listed and length capped
 *  - upstream error details are never echoed back to the caller
 */

export const AI_PHASES = ['observe', 'diagnose', 'measure', 'think', 'act'] as const;
export type AiPhase = (typeof AI_PHASES)[number];

export const AI_LANGUAGES = ['bn', 'en'] as const;
export type AiLanguage = (typeof AI_LANGUAGES)[number];

export const MAX_CONTEXT_CHARS = 1200;
export const MAX_QUESTION_CHARS = 800;
export const MAX_REPLY_CHARS = 1500;
export const MAX_BODY_BYTES = 16 * 1024;
export const UPSTREAM_TIMEOUT_MS = 8000;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const DEFAULT_RATE_LIMIT_MAX = 20;
const MAX_TRACKED_CLIENTS = 5000;

export interface AiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

/** Reads the AI configuration, or returns null when the endpoints must stay closed. */
export function getAiConfig(): AiConfig | null {
  const apiKey = process.env.ZAI_API_KEY?.trim();
  const rawBaseUrl = process.env.ZAI_BASE_URL?.trim();
  if (!apiKey || !rawBaseUrl) return null;

  return {
    apiKey,
    baseUrl: rawBaseUrl.replace(/\/+$/, ''),
    model: process.env.ZAI_MODEL?.trim() || 'glm-5.4',
  };
}

export function resolveLanguage(value: unknown): AiLanguage {
  return typeof value === 'string' && (AI_LANGUAGES as readonly string[]).includes(value)
    ? (value as AiLanguage)
    : 'bn';
}

export function isKnownPhase(value: unknown): value is AiPhase {
  return typeof value === 'string' && (AI_PHASES as readonly string[]).includes(value);
}

/** Trims and hard caps any caller supplied free text. */
export function capText(value: unknown, maxChars: number): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return trimmed.length > maxChars ? trimmed.slice(0, maxChars) : trimmed;
}

function headerValue(req: VercelRequest, name: string): string {
  const value = req.headers[name];
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

/** Only allow listed origins receive CORS headers, same origin calls need none. */
export function applyCors(req: VercelRequest, res: VercelResponse): void {
  const origin = headerValue(req, 'origin');
  if (!origin) return;

  const allowed = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (!allowed.includes(origin)) return;

  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '600');
}

function clientKey(req: VercelRequest): string {
  const forwarded = headerValue(req, 'x-forwarded-for').split(',')[0].trim();
  return forwarded || headerValue(req, 'x-real-ip').trim() || 'unknown';
}

const buckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Best effort per IP rate limit. On serverless the memory is not shared between
 * instances, so this limits a single hot instance rather than the whole site.
 */
export function checkRateLimit(req: VercelRequest, res: VercelResponse): boolean {
  const max = Number.parseInt(process.env.AI_RATE_LIMIT_MAX || '', 10) || DEFAULT_RATE_LIMIT_MAX;
  const now = Date.now();
  const key = clientKey(req);
  const bucket = buckets.get(key);

  if (bucket && bucket.resetAt > now) {
    if (bucket.count >= max) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      res.setHeader('X-RateLimit-Limit', String(max));
      res.setHeader('X-RateLimit-Remaining', '0');
      return false;
    }
    bucket.count += 1;
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - bucket.count)));
    return true;
  }

  if (buckets.size > MAX_TRACKED_CLIENTS) {
    for (const [tracked, value] of buckets) {
      if (value.resetAt <= now) buckets.delete(tracked);
    }
  }

  buckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  res.setHeader('X-RateLimit-Limit', String(max));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - 1)));
  return true;
}

/** Parses the request body and rejects anything oversized or malformed. */
export function readJsonBody(req: VercelRequest): Record<string, unknown> | null {
  const declared = Number.parseInt(headerValue(req, 'content-length'), 10);
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return null;

  const raw = req.body;
  if (raw && typeof raw === 'object') return raw as Record<string, unknown>;
  if (typeof raw !== 'string' || Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) return null;

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Calls the OpenAI compatible chat completions endpoint of Z.AI. */
export async function chatCompletion(
  config: AiConfig,
  messages: ChatMessage[],
  maxTokens: number
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        temperature: 0.7,
        max_tokens: maxTokens,
        thinking: { type: 'disabled' },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(`[ai] upstream responded with status ${response.status}`);
      throw new Error('upstream_error');
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) throw new Error('empty_completion');

    return content.trim().slice(0, MAX_REPLY_CHARS);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('[ai] upstream request timed out');
      throw new Error('upstream_timeout');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export function sendNotConfigured(res: VercelResponse, language: AiLanguage) {
  return res.status(503).json({
    success: false,
    error: 'AI_NOT_CONFIGURED',
    message:
      language === 'bn'
        ? 'এই মুহূর্তে AI পরামর্শ চালু নেই। নিচের নির্মিত হিন্ট ব্যবহার করুন।'
        : 'AI advice is not available right now. Please use the built-in hints.',
  });
}

export function sendBadRequest(res: VercelResponse, language: AiLanguage, detail: string) {
  return res.status(400).json({
    success: false,
    error: 'BAD_REQUEST',
    message:
      language === 'bn'
        ? 'অনুরোধটি গ্রহণ করা যায়নি।'
        : 'The request could not be accepted.',
    detail,
  });
}

export function sendRateLimited(res: VercelResponse, language: AiLanguage) {
  return res.status(429).json({
    success: false,
    error: 'RATE_LIMITED',
    message:
      language === 'bn'
        ? 'অনেকগুলো অনুরোধ এসেছে। একটু পরে আবার চেষ্টা করুন।'
        : 'Too many requests. Please try again shortly.',
  });
}

export function sendUpstreamError(res: VercelResponse, language: AiLanguage) {
  return res.status(502).json({
    success: false,
    error: 'AI_UPSTREAM_ERROR',
    message:
      language === 'bn'
        ? 'AI সেবায় সমস্যা হয়েছে। নির্মিত হিন্ট ব্যবহার করুন।'
        : 'The AI service had a problem. Please use the built-in hints.',
  });
}
