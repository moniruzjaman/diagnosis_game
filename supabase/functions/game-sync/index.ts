import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const encoder = new TextEncoder();
const GAME_IDS = new Set(["scout","doctor","farmer","quiz","match","hunt","sort","snake3d","triangle3d","patch3d"]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const rateBuckets = new Map<string, { start: number; count: number }>();

const corsHeaders = (origin: string | null) => {
  // The game hub is served from GitHub Pages (krishiai.live is no longer in
  // DNS). Ratings, results and achievements are silently dropped by the
  // browser unless the serving origin is allow-listed here, so keep the
  // GitHub Pages host alongside the legacy hosts.
  const allowed = origin && (() => {
    try {
      const host = new URL(origin).hostname;
      return host === "moniruzjaman.github.io"
        || host === "game.krishiai.live" || host.endsWith(".krishiai.live")
        || host.endsWith(".vercel.app") || host === "localhost";
    } catch { return false; }
  })();
  return {
    "Access-Control-Allow-Origin": allowed ? origin! : "https://moniruzjaman.github.io",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
};

async function signingKey() {
  return crypto.subtle.importKey("raw", encoder.encode(SERVICE_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function signSession(id: string): Promise<string> {
  const signature = await crypto.subtle.sign("HMAC", await signingKey(), encoder.encode(id));
  return btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
async function verifySession(token: unknown): Promise<string | null> {
  if (typeof token !== "string") return null;
  const [id, sig] = token.split(".");
  if (!id || !sig || !UUID_RE.test(id)) return null;
  try {
    const base64 = sig.replace(/-/g,"+").replace(/_/g,"/") + "=".repeat((4 - sig.length % 4) % 4);
    const bytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    const valid = await crypto.subtle.verify("HMAC", await signingKey(), bytes, encoder.encode(id));
    return valid ? id : null;
  } catch { return null; }
}
function rateAllowed(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const current = rateBuckets.get(ip);
  if (!current || now - current.start > 60_000) { rateBuckets.set(ip,{start:now,count:1}); return true; }
  if (current.count >= 60) return false;
  current.count++;
  return true;
}
const json = (data: unknown, status: number, headers: HeadersInit) =>
  new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type":"application/json", "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff" } });

Deno.serve(async (req: Request) => {
  const headers = corsHeaders(req.headers.get("origin"));
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error:"Method not allowed" },405,headers);
  if (!rateAllowed(req)) return json({ error:"Too many requests" },429,headers);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({error:"Invalid JSON"},400,headers); }
  const action = body.action;

  try {
    if (action === "create_session") {
      const language = body.language === "en" ? "en" : "bn";
      const gameVersion = typeof body.gameVersion === "string" ? body.gameVersion.slice(0,40) : "1.0.0";
      const { data, error } = await supabase.from("dg_sessions").insert([{language,game_version:gameVersion}]).select("id").single();
      if (error || !data) return json({error:"Could not create game session"},503,headers);
      return json({sessionId:data.id,sessionToken:`${data.id}.${await signSession(data.id)}`},201,headers);
    }

    const sessionId = await verifySession(body.sessionToken);
    if (!sessionId) return json({error:"Invalid or expired game session"},401,headers);

    if (action === "game_result") {
      const result = body.result as Record<string,unknown> | undefined;
      if (!result || !GAME_IDS.has(String(result.game_id)) || !UUID_RE.test(String(result.client_result_id ?? ""))) return json({error:"Invalid game result"},400,headers);
      const metadata = result.metadata && typeof result.metadata === "object" && !Array.isArray(result.metadata) ? result.metadata : {};
      const {error} = await supabase.from("dg_game_results").upsert([{
        session_id:sessionId, client_result_id:result.client_result_id, game_id:result.game_id,
        score:Math.max(0,Math.min(1000000,Math.round(Number(result.score)||0))),
        max_score:result.max_score == null ? null : Math.max(1,Math.round(Number(result.max_score)||1)),
        completed:result.completed !== false, passed:typeof result.passed === "boolean" ? result.passed : null,
        duration_seconds:result.duration_seconds == null ? null : Math.max(0,Math.min(86400,Math.round(Number(result.duration_seconds)||0))),
        skill_summary:Array.isArray(result.skill_summary) ? result.skill_summary.slice(0,20) : [],
        metadata,
      }],{onConflict:"session_id,client_result_id"});
      return error ? json({error:"Could not save result"},422,headers) : json({ok:true},200,headers);
    }

    if (action === "achievement") {
      const id = body.achievementId;
      const gameId = body.gameId;
      if (typeof id !== "string" || !/^[a-z0-9_]{1,64}$/.test(id) || (gameId != null && !GAME_IDS.has(String(gameId)))) return json({error:"Invalid achievement"},400,headers);
      const {error} = await supabase.from("dg_achievement_unlocks").upsert([{session_id:sessionId,achievement_id:id,game_id:gameId ?? null}],{onConflict:"session_id,achievement_id",ignoreDuplicates:true});
      return error ? json({error:"Could not save achievement"},422,headers) : json({ok:true},200,headers);
    }

    if (action === "journey") {
      const p = body.progress as Record<string,unknown> | undefined;
      if (!p || !["scout","doctor","farmer"].includes(String(p.stage_id))) return json({error:"Invalid journey progress"},400,headers);
      const {error} = await supabase.from("dg_journey_progress").upsert([{
        session_id:sessionId,stage_id:p.stage_id,done:p.done===true,
        best_score:Math.max(0,Math.min(100,Math.round(Number(p.best_score)||0))),
        plays:Math.max(0,Math.round(Number(p.plays)||0)),
        last_at:typeof p.last_at==="string"?p.last_at:null,updated_at:new Date().toISOString(),
      }],{onConflict:"session_id,stage_id"});
      return error ? json({error:"Could not save journey progress"},422,headers) : json({ok:true},200,headers);
    }

    if (action === "rating") {
      const rating = Number(body.rating);
      const category = body.category;
      if (!Number.isInteger(rating)||rating<1||rating>5||!["overall","usability","learning_value","performance"].includes(String(category))) return json({error:"Invalid rating"},400,headers);
      const {error} = await supabase.from("dg_game_ratings").upsert([{session_id:sessionId,rating,category}],{onConflict:"session_id,category"});
      return error ? json({error:"Could not save rating"},422,headers) : json({ok:true},200,headers);
    }

    return json({error:"Unknown sync action"},400,headers);
  } catch {
    return json({error:"Game sync failed"},500,headers);
  }
});
