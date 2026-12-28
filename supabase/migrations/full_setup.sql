-- Idempotent full Supabase setup (0001_init + 0002_rls) for Opsi 1 (PRD §11, §12).
-- Safe to run repeatedly in Supabase SQL Editor or via psql.

create table if not exists public.parent_consents (
  parent_id uuid primary key references auth.users (id) on delete cascade,
  consent_version text not null,
  consented_at timestamptz not null default now()
);

create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users (id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 12),
  avatar text not null,
  age smallint not null check (age between 3 and 12),
  level smallint not null default 1 check (level between 1 and 3),
  reminder_minutes smallint not null default 20 check (reminder_minutes between 10 and 60),
  play_ms bigint not null default 0 check (play_ms >= 0),
  migrated_guest_id text,
  created_at timestamptz not null default now(),
  unique (id, parent_id)
);

create unique index if not exists idx_child_profiles_parent_guest
  on public.child_profiles (parent_id, migrated_guest_id)
  where migrated_guest_id is not null;

create index if not exists idx_child_profiles_parent_id
  on public.child_profiles (parent_id);

create table if not exists public.progress (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users (id) on delete cascade,
  profile_id uuid not null,
  region_id text not null,
  animal_id text not null,
  completed_at timestamptz not null default now(),
  attempts integer not null default 1 check (attempts >= 1),
  unique (profile_id, animal_id),
  foreign key (profile_id, parent_id)
    references public.child_profiles (id, parent_id)
    on delete cascade
);

create index if not exists idx_progress_parent_id on public.progress (parent_id);
create index if not exists idx_progress_profile_id on public.progress (profile_id);
create index if not exists idx_progress_region_id on public.progress (region_id);
create index if not exists idx_progress_animal_id on public.progress (animal_id);

create table if not exists public.skill_levels (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users (id) on delete cascade,
  profile_id uuid not null,
  skill text not null check (skill in ('search', 'hearing', 'matching', 'recognizing', 'observing')),
  level smallint not null check (level between 1 and 3),
  streak_success smallint not null default 0 check (streak_success >= 0),
  streak_fail smallint not null default 0 check (streak_fail >= 0),
  updated_at timestamptz not null default now(),
  unique (profile_id, skill),
  foreign key (profile_id, parent_id)
    references public.child_profiles (id, parent_id)
    on delete cascade
);

create index if not exists idx_skill_levels_parent_id on public.skill_levels (parent_id);
create index if not exists idx_skill_levels_profile_id on public.skill_levels (profile_id);

alter table public.parent_consents enable row level security;
alter table public.child_profiles enable row level security;
alter table public.progress enable row level security;
alter table public.skill_levels enable row level security;

drop policy if exists parent_consents_select on public.parent_consents;
create policy parent_consents_select on public.parent_consents
  for select using (parent_id = auth.uid());
drop policy if exists parent_consents_insert on public.parent_consents;
create policy parent_consents_insert on public.parent_consents
  for insert with check (parent_id = auth.uid());
drop policy if exists parent_consents_update on public.parent_consents;
create policy parent_consents_update on public.parent_consents
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
drop policy if exists parent_consents_delete on public.parent_consents;
create policy parent_consents_delete on public.parent_consents
  for delete using (parent_id = auth.uid());

drop policy if exists child_profiles_select on public.child_profiles;
create policy child_profiles_select on public.child_profiles
  for select using (parent_id = auth.uid());
drop policy if exists child_profiles_insert on public.child_profiles;
create policy child_profiles_insert on public.child_profiles
  for insert with check (parent_id = auth.uid());
drop policy if exists child_profiles_update on public.child_profiles;
create policy child_profiles_update on public.child_profiles
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
drop policy if exists child_profiles_delete on public.child_profiles;
create policy child_profiles_delete on public.child_profiles
  for delete using (parent_id = auth.uid());

drop policy if exists progress_select on public.progress;
create policy progress_select on public.progress
  for select using (parent_id = auth.uid());
drop policy if exists progress_insert on public.progress;
create policy progress_insert on public.progress
  for insert with check (parent_id = auth.uid());
drop policy if exists progress_update on public.progress;
create policy progress_update on public.progress
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
drop policy if exists progress_delete on public.progress;
create policy progress_delete on public.progress
  for delete using (parent_id = auth.uid());

drop policy if exists skill_levels_select on public.skill_levels;
create policy skill_levels_select on public.skill_levels
  for select using (parent_id = auth.uid());
drop policy if exists skill_levels_insert on public.skill_levels;
create policy skill_levels_insert on public.skill_levels
  for insert with check (parent_id = auth.uid());
drop policy if exists skill_levels_update on public.skill_levels;
create policy skill_levels_update on public.skill_levels
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
drop policy if exists skill_levels_delete on public.skill_levels;
create policy skill_levels_delete on public.skill_levels
  for delete using (parent_id = auth.uid());
