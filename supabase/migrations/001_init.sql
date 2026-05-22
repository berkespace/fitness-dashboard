-- =============================================
-- Fitness Dashboard — Initial Schema
-- Supabase SQL Editor'a yapıştırıp Run yapın.
-- =============================================

-- Extensions
create extension if not exists "pgcrypto";

-- ---------------------------------------------
-- profiles
-- ---------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  height_cm numeric,
  target_weight_kg numeric,
  daily_calorie_goal int default 2200,
  daily_water_ml_goal int default 2500,
  daily_protein_goal_g int default 140,
  daily_carbs_goal_g int default 250,
  daily_fat_goal_g int default 70,
  created_at timestamptz default now()
);

-- ---------------------------------------------
-- body_metrics
-- ---------------------------------------------
create table if not exists public.body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  weight_kg numeric,
  heart_rate_bpm int,
  hydration_ml int,
  blood_cells_estimate int,
  notes text
);
create index if not exists body_metrics_user_recorded_idx
  on public.body_metrics (user_id, recorded_at desc);

-- ---------------------------------------------
-- exercises (master list — user_id null = sistem default)
-- ---------------------------------------------
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  muscle_group text,
  default_unit text default 'reps' check (default_unit in ('reps','seconds','meters')),
  created_at timestamptz default now()
);

-- ---------------------------------------------
-- workout_programs
-- ---------------------------------------------
create table if not exists public.workout_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  scheduled_for date,
  scheduled_time time,
  status text default 'planned' check (status in ('planned','done','skipped')),
  created_at timestamptz default now()
);
create index if not exists workout_programs_user_idx
  on public.workout_programs (user_id, scheduled_for);

-- ---------------------------------------------
-- workout_program_items
-- ---------------------------------------------
create table if not exists public.workout_program_items (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.workout_programs(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  target_sets int,
  target_reps int,
  target_duration_sec int,
  order_index int default 0
);

-- ---------------------------------------------
-- workout_logs
-- ---------------------------------------------
create table if not exists public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  program_id uuid references public.workout_programs(id) on delete set null,
  exercise_id uuid not null references public.exercises(id) on delete restrict,
  performed_at timestamptz not null default now(),
  sets int,
  reps int,
  weight_kg numeric,
  duration_sec int,
  notes text
);
create index if not exists workout_logs_user_idx
  on public.workout_logs (user_id, performed_at desc);

-- ---------------------------------------------
-- foods (master list — user_id null = sistem default)
-- ---------------------------------------------
create table if not exists public.foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  kcal_per_100g numeric,
  protein_g numeric,
  carbs_g numeric,
  fat_g numeric,
  created_at timestamptz default now()
);

-- ---------------------------------------------
-- meal_entries
-- ---------------------------------------------
create table if not exists public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  food_id uuid not null references public.foods(id) on delete restrict,
  eaten_at timestamptz not null default now(),
  quantity_g numeric not null,
  meal_type text default 'snack' check (meal_type in ('breakfast','lunch','dinner','snack'))
);
create index if not exists meal_entries_user_idx
  on public.meal_entries (user_id, eaten_at desc);

-- ---------------------------------------------
-- supplements
-- ---------------------------------------------
create table if not exists public.supplements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  dosage text,
  schedule_times time[] default '{}',
  active boolean default true,
  notes text,
  created_at timestamptz default now()
);

-- ---------------------------------------------
-- supplement_logs
-- ---------------------------------------------
create table if not exists public.supplement_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  supplement_id uuid not null references public.supplements(id) on delete cascade,
  taken_at timestamptz not null default now()
);
create index if not exists supplement_logs_user_idx
  on public.supplement_logs (user_id, taken_at desc);

-- =============================================
-- Row Level Security
-- =============================================
alter table public.profiles enable row level security;
alter table public.body_metrics enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_programs enable row level security;
alter table public.workout_program_items enable row level security;
alter table public.workout_logs enable row level security;
alter table public.foods enable row level security;
alter table public.meal_entries enable row level security;
alter table public.supplements enable row level security;
alter table public.supplement_logs enable row level security;

-- profiles: kullanıcı sadece kendi profili
drop policy if exists "profiles_self_select" on public.profiles;
create policy "profiles_self_select" on public.profiles for select
  using (auth.uid() = id);
drop policy if exists "profiles_self_insert" on public.profiles;
create policy "profiles_self_insert" on public.profiles for insert
  with check (auth.uid() = id);
drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles for update
  using (auth.uid() = id);

-- exercises & foods: user_id null (sistem default) herkes okuyabilir;
-- user_id eşitse her şey
drop policy if exists "exercises_read" on public.exercises;
create policy "exercises_read" on public.exercises for select
  using (user_id is null or auth.uid() = user_id);
drop policy if exists "exercises_write" on public.exercises;
create policy "exercises_write" on public.exercises for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "foods_read" on public.foods;
create policy "foods_read" on public.foods for select
  using (user_id is null or auth.uid() = user_id);
drop policy if exists "foods_write" on public.foods;
create policy "foods_write" on public.foods for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- generic user_id-bazlı policy macro
do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'body_metrics',
      'workout_programs',
      'workout_logs',
      'meal_entries',
      'supplements',
      'supplement_logs'
    ])
  loop
    execute format($f$
      drop policy if exists "%1$s_owner_all" on public.%1$s;
      create policy "%1$s_owner_all" on public.%1$s
        for all using (auth.uid() = user_id)
        with check (auth.uid() = user_id);
    $f$, t);
  end loop;
end$$;

-- workout_program_items: program sahibine bağlı
drop policy if exists "wpi_owner_all" on public.workout_program_items;
create policy "wpi_owner_all" on public.workout_program_items
  for all using (
    exists (
      select 1 from public.workout_programs p
      where p.id = workout_program_items.program_id
        and p.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.workout_programs p
      where p.id = workout_program_items.program_id
        and p.user_id = auth.uid()
    )
  );

-- =============================================
-- Trigger: yeni auth user → profiles satırı
-- =============================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================
-- Seed: birkaç sistem-default exercise & food
-- =============================================
insert into public.exercises (user_id, name, muscle_group, default_unit) values
  (null, 'Push-up', 'chest', 'reps'),
  (null, 'Squat', 'legs', 'reps'),
  (null, 'Plank', 'core', 'seconds'),
  (null, 'Side Plank', 'core', 'seconds'),
  (null, 'Rope Lifting', 'arms', 'reps'),
  (null, 'Pull-up', 'back', 'reps'),
  (null, 'Lunge', 'legs', 'reps'),
  (null, 'Burpee', 'full body', 'reps'),
  (null, 'Mountain Climber', 'core', 'seconds'),
  (null, 'Crunch', 'core', 'reps')
on conflict do nothing;

insert into public.foods (user_id, name, kcal_per_100g, protein_g, carbs_g, fat_g) values
  (null, 'Tavuk göğsü (haşlanmış)', 165, 31, 0, 3.6),
  (null, 'Yumurta', 155, 13, 1.1, 11),
  (null, 'Pirinç (pişmiş)', 130, 2.7, 28, 0.3),
  (null, 'Yulaf', 389, 17, 66, 7),
  (null, 'Muz', 89, 1.1, 23, 0.3),
  (null, 'Elma', 52, 0.3, 14, 0.2),
  (null, 'Yoğurt (yağsız)', 59, 10, 3.6, 0.4),
  (null, 'Avokado', 160, 2, 9, 15),
  (null, 'Somon', 208, 20, 0, 13),
  (null, 'Brokoli', 34, 2.8, 7, 0.4)
on conflict do nothing;
