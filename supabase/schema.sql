-- MakerForge database schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor → New query).
-- Safe to re-run: everything is guarded with IF NOT EXISTS / OR REPLACE.

-- ============================================================
-- Tables
-- ============================================================

create table if not exists public.ideas (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text default '',
  potential   text default 'medium',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.projects (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  title             text not null,
  description       text default '',
  is_indie_project  boolean not null default false,
  status            text not null default 'active',
  revenue_goal      text default '',
  current_revenue   numeric default 0,
  launch_date       text default '',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  project_id  uuid references public.projects (id) on delete cascade,
  title       text not null,
  description text default '',
  due_date    text default '',
  priority    text default 'medium',
  completed   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Helpful indexes for per-user reads.
create index if not exists ideas_user_id_idx    on public.ideas (user_id);
create index if not exists projects_user_id_idx on public.projects (user_id);
create index if not exists tasks_user_id_idx    on public.tasks (user_id);
create index if not exists tasks_project_id_idx on public.tasks (project_id);

-- ============================================================
-- Row Level Security — each user can only see/modify their own rows.
-- ============================================================

alter table public.ideas    enable row level security;
alter table public.projects enable row level security;
alter table public.tasks    enable row level security;

drop policy if exists "Users manage own ideas" on public.ideas;
create policy "Users manage own ideas" on public.ideas
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own projects" on public.projects;
create policy "Users manage own projects" on public.projects
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage own tasks" on public.tasks;
create policy "Users manage own tasks" on public.tasks
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
