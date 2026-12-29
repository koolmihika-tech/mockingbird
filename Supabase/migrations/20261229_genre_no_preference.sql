-- Sets every existing user's genre preference to "No preference", replacing
-- whatever they had picked. The old picks cannot be recovered afterwards.
-- Run once in the Supabase SQL editor.

begin;

delete from "Mockingbird".user_prefs;

insert into "Mockingbird".user_prefs (user_id, genre_id)
select u.id, g.genre_id
from auth.users u
cross join "Mockingbird"."Genre" g
where lower(g.genre_name) = 'no preference';

commit;
