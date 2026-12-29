-- Account deletion.
--
-- Run once in the Supabase SQL editor. Safe to re-run.
--
--  1. Every "Mockingbird" table with a user_id column gets a foreign key to
--     auth.users with ON DELETE CASCADE, so deleting an account (from the app
--     or the dashboard) removes its history, sessions, badges, preferences,
--     level and avatar.
--  2. Foreign keys pointing at user_sessions (the history tables' session_id)
--     cascade too, so they never block that delete.
--  3. "Mockingbird".delete_own_account() lets a signed-in user delete their own
--     account. The app calls it through supabase.rpc.
--
-- NOTE: step 1 permanently removes rows that belong to no existing account
-- (left over from users deleted earlier). A foreign key cannot be added while
-- such rows exist.

begin;

-- 1. user_id -> auth.users, cascading.
do $$
declare
  t record;
  fk record;
begin
  for t in
    select c.oid as table_oid, c.relname as table_name, a.attnum, a.atttypid
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    join pg_attribute a on a.attrelid = c.oid
    where n.nspname = 'Mockingbird'
      and c.relkind in ('r', 'p')
      and not c.relispartition
      and a.attname = 'user_id'
      and not a.attisdropped
  loop
    -- A non-uuid column cannot reference auth.users.id. delete_own_account()
    -- still clears these tables; the check query below lists them.
    if t.atttypid <> 'uuid'::regtype then
      continue;
    end if;

    -- Replace whatever foreign key user_id has now.
    for fk in
      select conname from pg_constraint
      where conrelid = t.table_oid and contype = 'f' and conkey = array[t.attnum]
    loop
      execute format('alter table "Mockingbird".%I drop constraint %I', t.table_name, fk.conname);
    end loop;

    execute format(
      'delete from "Mockingbird".%I x where x.user_id is not null
         and not exists (select 1 from auth.users u where u.id = x.user_id)',
      t.table_name);

    execute format(
      'alter table "Mockingbird".%I add constraint %I
         foreign key (user_id) references auth.users (id) on delete cascade',
      t.table_name, t.table_name || '_user_id_fkey');
  end loop;
end $$;

-- 2. Anything referencing user_sessions cascades with it.
do $$
declare
  fk record;
begin
  for fk in
    select
      con.conname,
      con.conrelid::regclass as child,
      con.confrelid::regclass as parent,
      (select string_agg(quote_ident(a.attname), ', ' order by k.ord)
         from unnest(con.conkey) with ordinality k(attnum, ord)
         join pg_attribute a on a.attrelid = con.conrelid and a.attnum = k.attnum) as child_cols,
      (select string_agg(quote_ident(a.attname), ', ' order by k.ord)
         from unnest(con.confkey) with ordinality k(attnum, ord)
         join pg_attribute a on a.attrelid = con.confrelid and a.attnum = k.attnum) as parent_cols
    from pg_constraint con
    where con.contype = 'f'
      and con.confrelid = to_regclass('"Mockingbird".user_sessions')
      and con.confdeltype <> 'c'
  loop
    execute format('alter table %s drop constraint %I', fk.child, fk.conname);
    execute format(
      'alter table %s add constraint %I foreign key (%s) references %s (%s) on delete cascade',
      fk.child, fk.conname, fk.child_cols, fk.parent, fk.parent_cols);
  end loop;
end $$;

-- 3. Self-service deletion. security definer because app users cannot delete
--    from auth.users themselves; it only ever touches the caller (auth.uid()).
create or replace function "Mockingbird".delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  t record;
begin
  if uid is null then
    raise exception 'Not signed in';
  end if;

  -- user_sessions goes last: history rows point at it.
  for t in
    select c.relname as table_name
    from pg_catalog.pg_class c
    join pg_catalog.pg_namespace n on n.oid = c.relnamespace
    join pg_catalog.pg_attribute a on a.attrelid = c.oid
    where n.nspname = 'Mockingbird'
      and c.relkind in ('r', 'p')
      and not c.relispartition
      and a.attname = 'user_id'
      and not a.attisdropped
    order by (c.relname = 'user_sessions')
  loop
    execute format('delete from "Mockingbird".%I where user_id::text = $1', t.table_name)
      using uid::text;
  end loop;

  delete from auth.users where id = uid;
end $$;

revoke all on function "Mockingbird".delete_own_account() from public, anon;
grant execute on function "Mockingbird".delete_own_account() to authenticated;

commit;

-- Make the API see the new function straight away.
notify pgrst, 'reload schema';

-- Check: every row should show cascades = true.
select
  c.relname as table_name,
  exists (
    select 1 from pg_constraint con
    where con.conrelid = c.oid
      and con.contype = 'f'
      and con.confrelid = 'auth.users'::regclass
      and con.confdeltype = 'c'
  ) as cascades
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
join pg_attribute a on a.attrelid = c.oid
where n.nspname = 'Mockingbird'
  and c.relkind in ('r', 'p')
  and a.attname = 'user_id'
  and not a.attisdropped
order by 1;
