import { getGameSessionToken } from './game-sync';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const ENDPOINT = SUPABASE_URL ? `${SUPABASE_URL.replace(/\/$/, '')}/functions/v1/game-reviews` : null;

export interface CommunityReview {
  gameId: string;
  rating: number;
  comment: string;
  wouldRecommend: boolean | null;
  createdAt: string;
}
export interface RatingAggregate { average: number | null; count: number }
export interface CommunitySummary {
  summary: Record<'overall' | 'usability' | 'learning_value' | 'performance', RatingAggregate>;
  reviews: CommunityReview[];
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  if (!SUPABASE_KEY) throw new Error('Community feedback is not configured.');
  const response = await fetch(url, {
    ...init,
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Request failed');
  return data as T;
}

export async function loadCommunitySummary(): Promise<CommunitySummary> {
  if (!ENDPOINT) throw new Error('Community feedback is not configured.');
  return request<CommunitySummary>(ENDPOINT, { method: 'GET' });
}

export async function submitCommunityReview(input: {
  gameId: string;
  rating: number;
  comment: string;
  wouldRecommend: boolean | null;
  gameSuggestion: string;
  publishConsent: boolean;
}): Promise<void> {
  if (!ENDPOINT) throw new Error('Community feedback is not configured.');
  const sessionToken = await getGameSessionToken();
  if (!sessionToken) throw new Error('Could not verify your anonymous game session. Please reconnect and try again.');
  await request(ENDPOINT, {
    method: 'POST',
    body: JSON.stringify({ action: 'submit_review', sessionToken, ...input }),
  });
}
