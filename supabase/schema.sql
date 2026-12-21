-- KrishiAI Diagnosis Game Hub: shared, privacy-first game persistence.
-- No names, email addresses, phone numbers, IPs, device fingerprints or profile data.
-- All writes are server-side; anon/authenticated roles receive no table privileges.

create table if not exists public.dg_sessions (
  id uuid primary key default gen_random_uuid(),
  language text not null default 'bn' check (language in ('bn','en')),
  game_version text not null default '1.0.0' check (length(game_version) <= 40),
  created_at timestamptz not null default now(),
  last_activity_at timestamptz not null default now()
);

create table if not exists public.dg_game_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.dg_sessions(id) on delete cascade,
  client_result_id uuid not null,
  game_id text not null check (game_id in ('scout','doctor','farmer','quiz','match','hunt','sort','snake3d','triangle3d','patch3d')),
  score integer not null default 0 check (score >= 0),
  max_score integer check (max_score is null or max_score > 0),
  completed boolean not null default true,
  passed boolean,
  duration_seconds integer check (duration_seconds is null or duration_seconds between 0 and 86400),
  skill_summary jsonb not null default '[]'::jsonb check (jsonb_typeof(skill_summary) = 'array'),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object' and pg_column_size(metadata) <= 4096),
  created_at timestamptz not null default now(),
  constraint dg_game_results_session_client_unique unique (session_id, client_result_id)
);

create table if not exists public.dg_achievement_unlocks (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.dg_sessions(id) on delete cascade,
  achievement_id text not null check (achievement_id ~ '^[a-z0-9_]{1,64}$'),
  game_id text check (game_id is null or game_id in ('scout','doctor','farmer','quiz','match','hunt','sort','snake3d','triangle3d','patch3d')),
  unlocked_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object' and pg_column_size(metadata) <= 2048),
  constraint dg_achievement_once_per_session unique (session_id, achievement_id)
);

create table if not exists public.dg_journey_progress (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.dg_sessions(id) on delete cascade,
  stage_id text not null check (stage_id in ('scout','doctor','farmer')),
  done boolean not null default false,
  best_score integer not null default 0 check (best_score between 0 and 100),
  plays integer not null default 0 check (plays >= 0),
  last_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint dg_journey_stage_once unique (session_id, stage_id)
);

create table if not exists public.dg_game_events (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.dg_sessions(id) on delete cascade,
  game_id text check (game_id is null or game_id in ('scout','doctor','farmer','quiz','match','hunt','sort','snake3d','triangle3d','patch3d')),
  phase text check (phase is null or phase ~ '^[a-z0-9_]{1,40}$'),
  event_type text not null check (event_type ~ '^[a-z0-9_]{1,48}$'),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object' and pg_column_size(metadata) <= 2048),
  created_at timestamptz not null default now()
);

create table if not exists public.dg_game_ratings (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.dg_sessions(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  category text not null default 'overall' check (category in ('overall','usability','learning_value','performance')),
  created_at timestamptz not null default now(),
  constraint dg_rating_once_per_session_category unique (session_id, category)
);

create index if not exists dg_game_results_game_created_idx on public.dg_game_results (game_id, created_at desc);
create index if not exists dg_game_results_session_created_idx on public.dg_game_results (session_id, created_at desc);
create index if not exists dg_game_events_session_created_idx on public.dg_game_events (session_id, created_at desc);
create index if not exists dg_game_events_game_event_created_idx on public.dg_game_events (game_id, event_type, created_at desc);
create index if not exists dg_achievement_unlocks_achievement_idx on public.dg_achievement_unlocks (achievement_id, unlocked_at desc);
create index if not exists dg_journey_progress_stage_done_idx on public.dg_journey_progress (stage_id, done);

alter table public.dg_sessions enable row level security;
alter table public.dg_game_results enable row level security;
alter table public.dg_achievement_unlocks enable row level security;
alter table public.dg_journey_progress enable row level security;
alter table public.dg_game_events enable row level security;
alter table public.dg_game_ratings enable row level security;

revoke all on table public.dg_sessions, public.dg_game_results, public.dg_achievement_unlocks,
  public.dg_journey_progress, public.dg_game_events, public.dg_game_ratings from anon, authenticated;
grant select, insert, update, delete on table public.dg_sessions, public.dg_game_results,
  public.dg_achievement_unlocks, public.dg_journey_progress, public.dg_game_events,
  public.dg_game_ratings to service_role;
grant usage, select on all sequences in schema public to service_role;

comment on table public.dg_sessions is 'Pseudonymous game sessions; no user profile or direct identifiers.';
comment on table public.dg_game_results is 'Idempotent score/result records for core journey and all seven arcade games.';
comment on table public.dg_achievement_unlocks is 'Achievement unlocks scoped to a pseudonymous game session.';
comment on table public.dg_journey_progress is 'Three-stage Rice Doctor Journey progress per pseudonymous session.';
comment on table public.dg_game_events is 'Sanitized learning/game events for service improvement; never store PII.';
comment on table public.dg_game_ratings is 'Structured 1-5 game ratings; no free-text personal information.';
