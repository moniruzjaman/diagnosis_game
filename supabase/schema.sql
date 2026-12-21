-- Privacy-first database schema for the diagnosis game.
--
-- Design principles:
--   * No personal identifiable information (PII) is ever stored.
--   * No IP addresses, user agents, or device fingerprints are recorded.
--   * Only anonymous session + phase interaction data is kept, solely to
--     improve the service (e.g. detect which phases players struggle with).
--   * All caller-supplied free text is length capped.
--   * Row Level Security is enabled; the service role is the only writer.
--
-- Provision: create a free Supabase project, then run this SQL in the SQL
-- editor. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as
-- Vercel environment variables (never commit them).

create extension if not exists pgcrypto;

-- One row per anonymous play session. The id is a random UUID; nothing here
-- can identify a real person.
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now(),
  language text not null check (language in ('bn', 'en')) default 'bn',
  game_version text not null default '1.0.0'
);

-- Anonymous phase interaction events. One row per meaningful action within a
-- phase (hint request, answer submit, error). metadata is capped and contains
-- no identifying information.
create table if not exists phase_events (
  id bigint generated always as identity primary key,
  session_id uuid not null references sessions(id) on delete cascade,
  phase text not null check (phase in ('observe', 'diagnose', 'measure', 'think', 'act')),
  event_type text not null check (event_type in ('hint_request', 'answer_submit', 'error', 'phase_complete')),
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists idx_phase_events_session_id on phase_events(session_id);
create index if not exists idx_phase_events_phase on phase_events(phase);
create index if not exists idx_phase_events_created_at on phase_events(created_at);

-- Only the service role (server-side) may write. Browser clients read nothing
-- from these tables directly, so no data leaks to the frontend.
alter table sessions enable row level security;
alter table phase_events enable row level security;

create policy "service role writes sessions" on sessions
  for all to service_role using (true) with check (true);

create policy "service role writes phase_events" on phase_events
  for all to service_role using (true) with check (true);

-- No policy for the anonymous/authenticated role: reads and writes are denied
-- by default, which keeps all game data server-side only.
