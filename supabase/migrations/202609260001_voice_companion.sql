create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id text primary key,
  name text not null check (char_length(btrim(name)) between 1 and 100),
  age smallint not null check (age between 1 and 120),
  topic text,
  target_field text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_topic_or_field_required check (
    nullif(btrim(topic), '') is not null
    or nullif(btrim(target_field), '') is not null
  )
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(user_id) on delete cascade,
  mode text not null check (mode in ('learn', 'interview')),
  topic text not null check (char_length(btrim(topic)) between 1 and 200),
  status text not null default 'in_progress' check (status in ('in_progress', 'complete', 'interrupted')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.transcripts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.sessions(id) on delete cascade,
  user_id text not null references public.profiles(user_id) on delete cascade,
  content jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null unique references public.sessions(id) on delete cascade,
  user_id text not null references public.profiles(user_id) on delete cascade,
  strengths jsonb not null default '[]'::jsonb,
  improvements jsonb not null default '[]'::jsonb,
  summary text not null default '',
  score smallint check (score between 0 and 100),
  created_at timestamptz not null default now()
);

create index if not exists sessions_user_started_at_idx
  on public.sessions (user_id, started_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists transcripts_set_updated_at on public.transcripts;
create trigger transcripts_set_updated_at
before update on public.transcripts
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.sessions enable row level security;
alter table public.transcripts enable row level security;
alter table public.feedback enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated
using ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated
using ((select auth.jwt() ->> 'sub') = user_id)
with check ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "sessions_select_own" on public.sessions;
create policy "sessions_select_own" on public.sessions
for select to authenticated
using ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "sessions_insert_own" on public.sessions;
create policy "sessions_insert_own" on public.sessions
for insert to authenticated
with check (
  (select auth.jwt() ->> 'sub') = user_id
  and exists (
    select 1 from public.profiles p where p.user_id = sessions.user_id
  )
);

drop policy if exists "sessions_update_own" on public.sessions;
create policy "sessions_update_own" on public.sessions
for update to authenticated
using ((select auth.jwt() ->> 'sub') = user_id)
with check ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "transcripts_select_own" on public.transcripts;
create policy "transcripts_select_own" on public.transcripts
for select to authenticated
using ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "transcripts_insert_own" on public.transcripts;
create policy "transcripts_insert_own" on public.transcripts
for insert to authenticated
with check (
  (select auth.jwt() ->> 'sub') = user_id
  and exists (
    select 1 from public.sessions s
    where s.id = transcripts.session_id and s.user_id = transcripts.user_id
  )
);

drop policy if exists "transcripts_update_own" on public.transcripts;
create policy "transcripts_update_own" on public.transcripts
for update to authenticated
using ((select auth.jwt() ->> 'sub') = user_id)
with check ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "feedback_select_own" on public.feedback;
create policy "feedback_select_own" on public.feedback
for select to authenticated
using ((select auth.jwt() ->> 'sub') = user_id);

drop policy if exists "feedback_insert_own" on public.feedback;
create policy "feedback_insert_own" on public.feedback
for insert to authenticated
with check (
  (select auth.jwt() ->> 'sub') = user_id
  and exists (
    select 1 from public.sessions s
    where s.id = feedback.session_id and s.user_id = feedback.user_id
  )
);

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.sessions to authenticated;
grant select, insert, update on public.transcripts to authenticated;
grant select, insert on public.feedback to authenticated;
