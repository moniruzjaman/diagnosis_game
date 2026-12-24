import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const encoder = new TextEncoder();
const GAME_IDS = new Set(["hub","diagnosis","farmer","anything","snake3d","triangle3d","patch3d","quiz","match","hunt","sort"]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const rateBuckets = new Map<string, { start: number; count: number }>();

function corsHeaders(origin: string | null): HeadersInit {
  const allowed = origin && (() => {
    try {
      const url = new URL(origin);
      return url.hostname === "diagnosis-game.vercel.app" || url.hostname.endsWith(".vercel.app") ||
        url.hostname.endsWith(".krishiai.live") || url.hostname === "localhost";
    } catch { return false; }
  })();
  return {
    "Access-Control-Allow-Origin": allowed ? origin! : "https://diagnosis-game.vercel.app",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin",
  };
}

async function signingKey() {
  return crypto.subtle.importKey("raw", encoder.encode(SERVICE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
}
async function verifySession(token: unknown): Promise<string | null> {
  if (typeof token !== "string") return null;
  const [id, sig] = token.split(".");
  if (!id || !sig || !UUID_RE.test(id)) return null;
  try {
    const base64 = sig.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - sig.length % 4) % 4);
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    return await crypto.subtle.verify("HMAC", await signingKey(), bytes, encoder.encode(id)) ? id : null;
  } catch { return null; }
}
function rateAllowed(req: Request): boolean {
  const key = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const current = rateBuckets.get(key);
  if (!current || now - current.start > 15 * 60_000) { rateBuckets.set(key, { start: now, count: 1 }); return true; }
  if (current.count >= 12) return false;
  current.count++;
  return true;
}
const json = (data: unknown, status: number, headers: HeadersInit) =>
  new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

Deno.serve(async (req: Request) => {
  const headers = corsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method === "GET") {
    try {
      const [{ data: ratings, error: ratingError }, { data: reviews, error: reviewError }] = await Promise.all([
        supabase.from("dg_game_ratings").select("rating,category"),
        supabase.from("dg_game_reviews").select("game_id,rating,comment,would_recommend,created_at")
          .eq("moderation_status", "approved").eq("publish_consent", true)
          .not("comment", "is", null).order("created_at", { ascending: false }).limit(8),
      ]);
      if (ratingError || reviewError) return json({ error: "Could not load community feedback" }, 503, headers);
      const categories = ["overall", "usability", "learning_value", "performance"] as const;
      const summary = Object.fromEntries(categories.map(category => {
        const values = (ratings ?? []).filter(row => row.category === category).map(row => Number(row.rating)).filter(n => n >= 1 && n <= 5);
        return [category, { average: values.length ? Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1)) : null, count: values.length }];
      }));
      return json({ summary, reviews: (reviews ?? []).map(row => ({
        gameId: row.game_id, rating: row.rating, comment: row.comment,
        wouldRecommend: row.would_recommend, createdAt: row.created_at,
      })) }, 200, headers);
    } catch { return json({ error: "Community feedback unavailable" }, 500, headers); }
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405, headers);
  if (!rateAllowed(req)) return json({ error: "Too many review submissions. Please try again later." }, 429, headers);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400, headers); }

  const sessionId = await verifySession(body.sessionToken);
  if (!sessionId) return json({ error: "Your game session could not be verified. Please try again." }, 401, headers);
  const gameId = String(body.gameId ?? "hub");
  const rating = Number(body.rating);
  if (!GAME_IDS.has(gameId) || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return json({ error: "Invalid game review" }, 400, headers);
  }
  const clean = (value: unknown, max: number) => typeof value === "string"
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) || null
    : null;
  const comment = clean(body.comment, 600);
  const suggestion = clean(body.gameSuggestion, 400);
  const wouldRecommend = typeof body.wouldRecommend === "boolean" ? body.wouldRecommend : null;
  const publishConsent = body.publishConsent === true && !!comment;
  if (!comment && !suggestion && wouldRecommend === null) return json({ error: "No feedback to save" }, 400, headers);

  try {
    const { error } = await supabase.from("dg_game_reviews").upsert([{
      session_id: sessionId, game_id: gameId, rating, comment,
      would_recommend: wouldRecommend, game_suggestion: suggestion,
      publish_consent: publishConsent, moderation_status: "pending",
      updated_at: new Date().toISOString(),
    }], { onConflict: "session_id,game_id" });
    return error ? json({ error: "Could not save review" }, 422, headers) : json({ ok: true, moderation: "pending" }, 200, headers);
  } catch { return json({ error: "Review submission failed" }, 500, headers); }
});
