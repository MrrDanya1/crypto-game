create extension if not exists pgcrypto;
create table if not exists public.telegram_login_challenges (
 id uuid primary key default gen_random_uuid(), code text not null unique,
 telegram_user_id bigint, telegram_username text, first_name text,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default (now()+interval '10 minutes'),
 consumed_at timestamptz
);
create table if not exists public.game_players (
 id uuid primary key default gen_random_uuid(), telegram_user_id bigint not null unique,
 telegram_username text, first_name text not null default 'Игрок',
 created_at timestamptz not null default now(), last_seen_at timestamptz not null default now()
);
create table if not exists public.game_sessions (
 token_hash text primary key, player_id uuid not null references public.game_players(id) on delete cascade,
 created_at timestamptz not null default now(), expires_at timestamptz not null
);
alter table public.telegram_login_challenges enable row level security;
alter table public.game_players enable row level security;
alter table public.game_sessions enable row level security;
revoke all on public.telegram_login_challenges from anon, authenticated;
revoke all on public.game_players from anon, authenticated;
revoke all on public.game_sessions from anon, authenticated;
create index if not exists telegram_login_challenges_expiry_idx on public.telegram_login_challenges(expires_at);
create index if not exists game_sessions_expiry_idx on public.game_sessions(expires_at);