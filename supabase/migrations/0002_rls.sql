-- Row Level Security policies (PRD §11):
-- Direct parent_id = auth.uid() checks without joins.

alter table public.parent_consents enable row level security;
alter table public.child_profiles enable row level security;
alter table public.progress enable row level security;
alter table public.skill_levels enable row level security;

create policy parent_consents_select on public.parent_consents
  for select using (parent_id = auth.uid());
create policy parent_consents_insert on public.parent_consents
  for insert with check (parent_id = auth.uid());
create policy parent_consents_update on public.parent_consents
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
create policy parent_consents_delete on public.parent_consents
  for delete using (parent_id = auth.uid());

create policy child_profiles_select on public.child_profiles
  for select using (parent_id = auth.uid());
create policy child_profiles_insert on public.child_profiles
  for insert with check (parent_id = auth.uid());
create policy child_profiles_update on public.child_profiles
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
create policy child_profiles_delete on public.child_profiles
  for delete using (parent_id = auth.uid());

create policy progress_select on public.progress
  for select using (parent_id = auth.uid());
create policy progress_insert on public.progress
  for insert with check (parent_id = auth.uid());
create policy progress_update on public.progress
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
create policy progress_delete on public.progress
  for delete using (parent_id = auth.uid());

create policy skill_levels_select on public.skill_levels
  for select using (parent_id = auth.uid());
create policy skill_levels_insert on public.skill_levels
  for insert with check (parent_id = auth.uid());
create policy skill_levels_update on public.skill_levels
  for update using (parent_id = auth.uid()) with check (parent_id = auth.uid());
create policy skill_levels_delete on public.skill_levels
  for delete using (parent_id = auth.uid());
