-- Lets a signed-in user read and change their own avatar.
-- Run once in the Supabase SQL editor. Safe to re-run.

begin;

grant select, insert, update, delete on "Mockingbird".user_avatar to authenticated;

alter table "Mockingbird".user_avatar enable row level security;

drop policy if exists "Users manage their own avatar" on "Mockingbird".user_avatar;
create policy "Users manage their own avatar"
  on "Mockingbird".user_avatar
  for all
  to authenticated
  using (user_id::text = auth.uid()::text)
  with check (user_id::text = auth.uid()::text);

commit;
