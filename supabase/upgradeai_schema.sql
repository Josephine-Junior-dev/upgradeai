-- UpgradeAI schema for the existing Garage Operations Supabase project.
-- Run in Supabase SQL Editor while signed in as project owner.
create extension if not exists pgcrypto;
create table if not exists public.up_prospects (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, website text not null, industry text, city text, country text,
 email text, phone text, status text not null default 'Discovered',
 notes text, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 constraint up_prospects_status_check check (status in ('Discovered','Audited','Qualified','Proposal drafted','Contacted','Interested','Quoted','Won','Lost'))
);
create table if not exists public.up_audits (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 prospect_id uuid references public.up_prospects(id) on delete set null,
 url text not null, device text not null, score integer not null check(score between 0 and 100),
 categories jsonb not null default '[]'::jsonb, findings jsonb not null default '[]'::jsonb,
 report jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table if not exists public.up_proposals (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 prospect_id uuid references public.up_prospects(id) on delete set null,
 audit_id uuid references public.up_audits(id) on delete set null,
 title text not null, price text, body text not null, status text not null default 'Draft',
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.up_activity (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 message text not null, created_at timestamptz not null default now()
);
alter table public.up_prospects enable row level security;
alter table public.up_audits enable row level security;
alter table public.up_proposals enable row level security;
alter table public.up_activity enable row level security;
drop policy if exists "up_prospects_owner_all" on public.up_prospects;
create policy "up_prospects_owner_all" on public.up_prospects for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "up_audits_owner_all" on public.up_audits;
create policy "up_audits_owner_all" on public.up_audits for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "up_proposals_owner_all" on public.up_proposals;
create policy "up_proposals_owner_all" on public.up_proposals for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "up_activity_owner_all" on public.up_activity;
create policy "up_activity_owner_all" on public.up_activity for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.up_prospects, public.up_audits, public.up_proposals, public.up_activity to authenticated;
create index if not exists up_prospects_user_status_idx on public.up_prospects(user_id,status);
create index if not exists up_audits_user_created_idx on public.up_audits(user_id,created_at desc);
create index if not exists up_proposals_user_created_idx on public.up_proposals(user_id,created_at desc);

-- Single per-user workspace snapshot used by the SaaS auth/sync layer.
-- RLS ensures a signed-in user can only read/write their own workspace.
create table if not exists public.up_workspaces (
 user_id uuid primary key references auth.users(id) on delete cascade,
 workspace jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.up_workspaces enable row level security;
drop policy if exists "up_workspaces_owner_all" on public.up_workspaces;
create policy "up_workspaces_owner_all" on public.up_workspaces
 for all to authenticated
 using (user_id = auth.uid())
 with check (user_id = auth.uid());
grant select, insert, update, delete on public.up_workspaces to authenticated;
