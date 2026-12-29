-- Replaces "Mockingbird"."levels" with the level structure defined in
-- data/curriculum.ts: 16 rows, one per level, graded A1-C1.
--
-- Run once in the Supabase SQL editor. Generated from data/curriculum.ts and
-- data/songs.ts -- regenerate rather than hand-edit.
--
-- One row per level, not per (level, topic) as the old table had: since the
-- vocab-bank refactor the app no longer reads topics from here. The surviving
-- readers are Supabase/services/levels.ts fetchAvailableLevels (the onboarding
-- picker) and fetchUserLevel (the learner's saved level), both of which need
-- only level_id, level_name and complexity. Which topics a level teaches now
-- lives in data/curriculum.ts; the `topics` column keeps the list as text so
-- the table still reads on its own, and `goal` mirrors focus_area.
--
-- Lesson progress does NOT key off these rows: app/lessons/topic/[levelId].tsx
-- writes lesson_history.lesson_id and user_activity_history.activity_id from
-- data/curriculum.ts VOCAB_LESSONS, which the app resolves in memory.

begin;

-- 1. The CEFR grade column. No-op if it is already there.
alter table "Mockingbird"."levels"
  add column if not exists cefr_level text;

-- 2. The new structure. Re-runnable: an existing level_id is updated in place.
insert into "Mockingbird"."levels"
  (level_id, level_name, cefr_level, focus_area, topics, goal, suggested_song)
values
  ('5e550001-0000-4000-8000-000000000001'::uuid, '1', 'A1', 'Survival Spanish', 'Greetings & courtesy, Core words, Numbers & quantities, Food & drink, Shopping & money, City & directions, Travel & transport', 'Survival Spanish', 'Me Gustas Tú'),  -- 7 topics
  ('5e550001-0000-4000-8000-000000000002'::uuid, '2', 'A1', 'Personal Information', 'People & nationalities, Time & dates, Work & jobs, Body & health, Leisure & sports, Communication & technology', 'Personal Information', 'La Libertad'),  -- 6 topics
  ('5e550001-0000-4000-8000-000000000003'::uuid, '3', 'A1', 'Everyday Objects', 'Colors & descriptions, Home, Clothing, School & learning, Animals, Nature & weather', 'Everyday Objects', 'Limón y Sal'),  -- 6 topics
  ('5e550001-0000-4000-8000-000000000004'::uuid, '4', 'A1', 'Family and Relationships', 'Family & relationships, Feelings & personality, Everyday actions, Arts & media, Ideas & situations, Society & government', 'Family and Relationships', 'Mejor Que Ayer'),  -- 6 topics
  ('5e550001-0000-4000-8000-000000000005'::uuid, '5', 'A2', 'Daily Life', 'Everyday actions, Time & dates, Numbers & quantities, Family & relationships, Home, Food & drink, Clothing, Body & health', 'Daily Life', 'Robarte un Beso'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000006'::uuid, '6', 'A2', 'Out and About', 'City & directions, Travel & transport, Shopping & money, Work & jobs, School & learning, Leisure & sports, Nature & weather, Animals', 'Out and About', 'Vivir Mi Vida'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000007'::uuid, '7', 'A2', 'People and Opinions', 'Greetings & courtesy, Core words, People & nationalities, Feelings & personality, Colors & descriptions, Communication & technology, Arts & media, Ideas & situations, Society & government', 'People and Opinions', 'La Bicicleta'),  -- 9 topics
  ('5e550001-0000-4000-8000-000000000008'::uuid, '8', 'B1', 'Home and Health', 'Everyday actions, Time & dates, Numbers & quantities, Family & relationships, Home, Food & drink, Clothing, Body & health', 'Home and Health', 'Bailando'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000009'::uuid, '9', 'B1', 'Work and the World', 'City & directions, Travel & transport, Shopping & money, Work & jobs, School & learning, Leisure & sports, Nature & weather, Animals', 'Work and the World', 'Vivir Sin Aire'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000010'::uuid, '10', 'B1', 'Culture and Society', 'Greetings & courtesy, Core words, People & nationalities, Feelings & personality, Colors & descriptions, Communication & technology, Arts & media, Ideas & situations, Society & government', 'Culture and Society', 'A Dios Le Pido'),  -- 9 topics
  ('5e550001-0000-4000-8000-000000000011'::uuid, '11', 'B2', 'Modern Living', 'Everyday actions, Time & dates, Numbers & quantities, Family & relationships, Home, Food & drink, Clothing, Body & health', 'Modern Living', 'Corazón Partío'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000012'::uuid, '12', 'B2', 'Careers and Environment', 'City & directions, Travel & transport, Shopping & money, Work & jobs, School & learning, Leisure & sports, Nature & weather, Animals', 'Careers and Environment', 'Hijo de la Luna'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000013'::uuid, '13', 'B2', 'Ideas and Debate', 'Greetings & courtesy, Core words, People & nationalities, Feelings & personality, Colors & descriptions, Communication & technology, Arts & media, Ideas & situations, Society & government', 'Ideas and Debate', 'Latinoamérica'),  -- 9 topics
  ('5e550001-0000-4000-8000-000000000014'::uuid, '14', 'C1', 'Everyday Nuance', 'Everyday actions, Time & dates, Numbers & quantities, Family & relationships, Home, Food & drink, Clothing, Body & health', 'Everyday Nuance', 'Ojalá'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000015'::uuid, '15', 'C1', 'The Wider World', 'City & directions, Travel & transport, Shopping & money, Work & jobs, School & learning, Leisure & sports, Nature & weather, Animals', 'The Wider World', 'Pedro Navaja'),  -- 8 topics
  ('5e550001-0000-4000-8000-000000000016'::uuid, '16', 'C1', 'Abstract Thought', 'Greetings & courtesy, Core words, People & nationalities, Feelings & personality, Colors & descriptions, Communication & technology, Arts & media, Ideas & situations, Society & government', 'Abstract Thought', 'Mediterráneo')  -- 9 topics
on conflict (level_id) do update set
  level_name     = excluded.level_name,
  cefr_level     = excluded.cefr_level,
  focus_area     = excluded.focus_area,
  topics         = excluded.topics,
  goal           = excluded.goal,
  suggested_song = excluded.suggested_song;

-- 3. Keep complexity in step with cefr_level: data/curriculum.ts sets
--    complexity to the grade, and fetchUserLevel still selects it.
update "Mockingbird"."levels"
set complexity = cefr_level
where level_id::text like '5e550001-0000-4000-8000-%';

-- 4. Re-point every learner's saved level at the new row for the same level
--    number, BEFORE the old rows go -- user_levels.level_id references
--    levels.level_id, so deleting first would orphan or block them. A saved
--    level with no counterpart in the new structure falls back to level 1.
update "Mockingbird"."user_levels" ul
set level_id = coalesce(
  (select l.level_id
     from "Mockingbird"."levels" l
     join "Mockingbird"."levels" old on old.level_id = ul.level_id
    where l.level_name = old.level_name
      and l.level_id::text like '5e550001-0000-4000-8000-%'
    limit 1),
  '5e550001-0000-4000-8000-000000000001'::uuid
)
where ul.level_id::text not like '5e550001-0000-4000-8000-%';

-- 5. Drop every row that is not part of the new structure.
delete from "Mockingbird"."levels"
where level_id::text not like '5e550001-0000-4000-8000-%';

commit;

-- Check:
--   select level_name, cefr_level, focus_area, suggested_song
--     from "Mockingbird"."levels" order by level_name::int;   -- expect 16 rows
--   select count(*) from "Mockingbird"."user_levels" ul
--     left join "Mockingbird"."levels" l using (level_id)
--    where l.level_id is null;                                -- expect 0
