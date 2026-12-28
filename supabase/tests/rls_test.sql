-- SQL isolation & cascade test for Supabase RLS (PRD §11, §12, §15 stage 1).
-- Run inside psql / Supabase SQL Editor; rolls back all test rows cleanly.

begin;

do $$
declare
  user_a uuid := '11111111-1111-1111-1111-111111111111';
  user_b uuid := '22222222-2222-2222-2222-222222222222';
  profile_a uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  cnt integer;
begin
  insert into auth.users (id, email) values (user_a, 'parent-a@example.com') on conflict do nothing;
  insert into auth.users (id, email) values (user_b, 'parent-b@example.com') on conflict do nothing;

  perform set_config('request.jwt.claims', json_build_object('sub', user_a::text, 'role', 'authenticated')::text, true);
  set local role authenticated;

  insert into public.parent_consents (parent_id, consent_version) values (user_a, 'v1');
  insert into public.child_profiles (id, parent_id, nickname, avatar, age, level)
    values (profile_a, user_a, 'Ari', 'bintang', 5, 2);
  insert into public.progress (parent_id, profile_id, region_id, animal_id)
    values (user_a, profile_a, 'terumbu-karang', 'ikan-badut');
  insert into public.skill_levels (parent_id, profile_id, skill, level)
    values (user_a, profile_a, 'recognizing', 2);

  select count(*) into cnt from public.child_profiles where id = profile_a;
  if cnt <> 1 then raise exception 'User A cannot see own child profile'; end if;

  perform set_config('request.jwt.claims', json_build_object('sub', user_b::text, 'role', 'authenticated')::text, true);

  select count(*) into cnt from public.child_profiles where id = profile_a;
  if cnt <> 0 then raise exception 'RLS breach: User B can read User A profile'; end if;

  select count(*) into cnt from public.progress where profile_id = profile_a;
  if cnt <> 0 then raise exception 'RLS breach: User B can read User A progress'; end if;

  begin
    insert into public.progress (parent_id, profile_id, region_id, animal_id)
      values (user_b, profile_a, 'terumbu-karang', 'penyu-hijau');
    raise exception 'FK/RLS breach: User B inserted progress for User A profile';
  exception when foreign_key_violation or insufficient_privilege then
    null;
  end;

  reset role;
  set local role anon;
  select count(*) into cnt from public.child_profiles;
  if cnt <> 0 then raise exception 'RLS breach: anon can read child_profiles'; end if;

  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', user_a::text, 'role', 'authenticated')::text, true);
  set local role authenticated;
  delete from public.child_profiles where id = profile_a;

  select count(*) into cnt from public.progress where profile_id = profile_a;
  if cnt <> 0 then raise exception 'Cascade delete failed on progress'; end if;
  select count(*) into cnt from public.skill_levels where profile_id = profile_a;
  if cnt <> 0 then raise exception 'Cascade delete failed on skill_levels'; end if;
end $$;

rollback;
