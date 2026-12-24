-- Moderated, pseudonymous community reviews for Agri Wisdom Game Hub.
-- Existing dg_game_ratings are preserved and remain aggregate-only.
create table if not exists public.dg_game_reviews (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.dg_sessions(id) on delete cascade,
  game_id text not null check (game_id in ('hub','diagnosis','farmer','anything','snake3d','triangle3d','patch3d','quiz','match','hunt','sort')),
  rating smallint not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 600),
  would_recommend boolean,
  game_suggestion text check (game_suggestion is null or char_length(game_suggestion) <= 400),
  publish_consent boolean not null default false,
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dg_game_review_once_per_session unique (session_id, game_id)
);

create index if not exists dg_game_reviews_public_idx
  on public.dg_game_reviews (moderation_status, publish_consent, created_at desc);
create index if not exists dg_game_reviews_game_idx
  on public.dg_game_reviews (game_id, moderation_status, created_at desc);

alter table public.dg_game_reviews enable row level security;
revoke all on table public.dg_game_reviews from anon, authenticated;
grant select, insert, update, delete on table public.dg_game_reviews to service_role;

comment on table public.dg_game_reviews is
  'Pseudonymous player feedback. Public excerpts require explicit consent and manual moderation; suggestions remain private.';
