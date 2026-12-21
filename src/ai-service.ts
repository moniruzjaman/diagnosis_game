// Client for the AI endpoints in /api.
//
// The endpoints are optional. When they are not configured, or when a request
// fails, every helper resolves to null so the interface can keep using the
// built-in Bengali hints that ship with the game.

const REQUEST_TIMEOUT_MS = 8000;

interface AIHintResponse {
  success: boolean;
  hint?: string;
  phase?: string;
  error?: string;
}

interface AIQAResponse {
  success: boolean;
  answer?: string;
  error?: string;
}

async function postJSON<T>(path: string, payload: unknown): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Ask the AI endpoint for a contextual hint.
 * Returns null when the AI service is unavailable, so the caller can keep its
 * own built-in hint.
 */
export async function getAIHint(
  phase: string,
  context?: string,
  language = 'bn'
): Promise<string | null> {
  const data = await postJSON<AIHintResponse>('/api/ai-hint', { phase, context, language });
  if (!data || !data.success) return null;
  if (typeof data.hint !== 'string' || !data.hint.trim()) return null;
  return data.hint.trim();
}

/**
 * Ask the AI endpoint a question.
 * Returns null when the AI service is unavailable.
 */
export async function askAIQuestion(
  question: string,
  language = 'bn'
): Promise<string | null> {
  const data = await postJSON<AIQAResponse>('/api/ai-qa', { question, language });
  if (!data || !data.success) return null;
  if (typeof data.answer !== 'string' || !data.answer.trim()) return null;
  return data.answer.trim();
}
