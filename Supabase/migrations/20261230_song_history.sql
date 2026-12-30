-- Song practice history: one row per attempt at a song's reading or writing
-- questions. lesson_history cannot hold these, as its lesson_id references
-- levels and a song is not a level.
--
-- Run once in the Supabase SQL editor. Safe to re-run.

begin;

create table if not exists "Mockingbird".song_history (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  session_id uuid references "Mockingbird".user_sessions (session_id) on delete cascade,
  -- data/songs.ts Song.historyId. Songs live in the app, not in a table.
  song_id    uuid not null,
  mode       text not null check (mode in ('reading', 'writing')),
  time_sec   int8 not null check (time_sec >= 0),
  accuracy   int4 not null check (accuracy between 0 and 100),
  created_at timestamptz not null default now()
);

create index if not exists song_history_user_id_idx
  on "Mockingbird".song_history (user_id, created_at);

-- Learners may add and read their own rows, nothing else.
alter table "Mockingbird".song_history enable row level security;

revoke all on "Mockingbird".song_history from anon, authenticated;
grant select, insert on "Mockingbird".song_history to authenticated;
grant all on "Mockingbird".song_history to service_role;

drop policy if exists "Users read their own song history" on "Mockingbird".song_history;
create policy "Users read their own song history"
  on "Mockingbird".song_history
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users add their own song history" on "Mockingbird".song_history;
create policy "Users add their own song history"
  on "Mockingbird".song_history
  for insert
  to authenticated
  with check (user_id = auth.uid());

commit;

-- Make the API see the new table straight away.
notify pgrst, 'reload schema';
