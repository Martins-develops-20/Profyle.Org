-- Profyle Phase 0 / Phase 1 Initial Schema
-- Matches Profyle_Technical_PRD.md Section 3.2 & 3.3

create extension if not exists "pgcrypto";

-- 1. PROFILES (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  avatar_url text,
  onboarding_completed boolean not null default false,
  ai_processing_consent_at timestamptz,
  default_page_size text not null default 'A4' check (default_page_size in ('A4', 'LETTER')),
  preferences jsonb not null default '{}'::jsonb,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'pro')),
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically provision profile on auth.users insert
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. TEMPLATES
create table public.templates (
  id text primary key,
  name text not null,
  category text not null check (category in (
    'professional', 'minimal', 'modern', 'creative', 'executive', 'academic', 'entry_level'
  )),
  description text not null,
  thumbnail_url text not null,
  layout_config jsonb not null,
  readability_notes text not null,
  supported_page_sizes text[] not null default array['A4', 'LETTER'],
  plan_tier text not null default 'free' check (plan_tier in ('free', 'pro')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. RESUMES
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Untitled Resume',
  target_role text,
  template_id text not null references public.templates(id),
  content_json jsonb not null,
  design_config jsonb not null,
  page_size text not null default 'A4' check (page_size in ('A4', 'LETTER')),
  status text not null default 'draft' check (status in ('draft', 'ready', 'archived')),
  creation_method text not null default 'template' check (creation_method in ('ai_guided', 'template', 'upload')),
  schema_version integer not null default 1,
  revision integer not null default 1,
  last_autosaved_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_resumes_user_active on public.resumes(user_id, updated_at desc)
  where deleted_at is null;

-- 4. AI INTAKE SESSIONS
create table public.ai_intake_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  current_step text not null default 'target_role',
  intake_payload jsonb not null default '{}'::jsonb,
  follow_up_questions jsonb not null default '[]'::jsonb,
  confirmed_facts_at timestamptz,
  generated_resume_id uuid references public.resumes(id) on delete set null,
  status text not null default 'in_progress' check (status in ('in_progress', 'ready_to_generate', 'completed', 'abandoned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_ai_intake_user_status on public.ai_intake_sessions(user_id, status, updated_at desc);

-- 5. AI USAGE LOGS (NO resume PII)
create table public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  resume_id uuid references public.resumes(id) on delete set null,
  action_type text not null check (action_type in (
    'intake_follow_up', 'generate_draft', 'draft_summary', 'rewrite_clarity',
    'fix_grammar', 'notes_to_bullets', 'stronger_verbs', 'tone_variant',
    'suggest_skills', 'assist_follow_up'
  )),
  prompt_version text not null,
  model text not null,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  estimated_cost_usd numeric(10, 6) not null default 0,
  status text not null check (status in ('success', 'validation_failed', 'provider_error', 'rate_limited')),
  latency_ms integer,
  created_at timestamptz not null default now()
);

create index idx_ai_usage_user_month on public.ai_usage_logs(user_id, created_at desc);

-- 6. RESUME EXPORTS
create table public.resume_exports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  resume_id uuid not null references public.resumes(id) on delete cascade,
  format text not null default 'pdf' check (format in ('pdf', 'docx')),
  page_size text not null check (page_size in ('A4', 'LETTER')),
  filename text not null,
  storage_path text,
  page_count integer,
  file_size_bytes integer,
  validation_checks jsonb not null default '{}'::jsonb,
  status text not null check (status in ('processing', 'completed', 'failed')),
  error_code text,
  created_at timestamptz not null default now()
);

create index idx_resume_exports_user on public.resume_exports(user_id, created_at desc);

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();
create trigger trg_resumes_updated_at before update on public.resumes
  for each row execute procedure public.set_updated_at();
create trigger trg_ai_intake_updated_at before update on public.ai_intake_sessions
  for each row execute procedure public.set_updated_at();

-- ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.resumes enable row level security;
alter table public.ai_intake_sessions enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.resume_exports enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "templates_select_active" on public.templates
  for select using (is_active = true);

create policy "resumes_select_own" on public.resumes
  for select using (auth.uid() = user_id and deleted_at is null);
create policy "resumes_insert_own" on public.resumes
  for insert with check (auth.uid() = user_id);
create policy "resumes_update_own" on public.resumes
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "resumes_delete_own" on public.resumes
  for delete using (auth.uid() = user_id);

create policy "intake_all_own" on public.ai_intake_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "ai_usage_select_own" on public.ai_usage_logs
  for select using (auth.uid() = user_id);

create policy "exports_select_own" on public.resume_exports
  for select using (auth.uid() = user_id);

-- PRIVATE STORAGE BUCKET FOR EXPORTS
insert into storage.buckets (id, name, public)
values ('resume-exports', 'resume-exports', false)
on conflict (id) do nothing;

create policy "exports_storage_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'resume-exports' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "exports_storage_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'resume-exports' and (storage.foldername(name))[1] = auth.uid()::text);

-- SEED CURATED LAUNCH TEMPLATES
insert into public.templates (id, name, category, description, thumbnail_url, layout_config, readability_notes, plan_tier, sort_order)
values
  (
    'modern-clarity',
    'Modern Clarity',
    'modern',
    'Clean single-column hierarchy with crisp section dividers and subtle accent styling.',
    '/templates/modern-clarity.svg',
    '{"columns": 1, "headerStyle": "left", "accentRule": true}'::jsonb,
    'Single-column linear DOM reading order; verified clean text extraction across A4 and US Letter.',
    'free',
    1
  ),
  (
    'professional-classic',
    'Professional Classic',
    'professional',
    'Traditional structured layout tailored for corporate, finance, and operations roles.',
    '/templates/professional-classic.svg',
    '{"columns": 1, "headerStyle": "center", "accentRule": true}'::jsonb,
    'Conventional section headings and standard spacing for reliable ATS parsing.',
    'free',
    2
  ),
  (
    'minimal-mono',
    'Minimal',
    'minimal',
    'Restrained typography with generous whitespace for engineering and product candidates.',
    '/templates/minimal-mono.svg',
    '{"columns": 1, "headerStyle": "left", "accentRule": false}'::jsonb,
    'High-contrast single column with minimal visual ornament.',
    'free',
    3
  ),
  (
    'entry-focus',
    'Entry Focus',
    'entry_level',
    'Balanced layout emphasizing education, projects, internships, and transferable skills.',
    '/templates/entry-focus.svg',
    '{"columns": 1, "headerStyle": "left", "accentRule": true}'::jsonb,
    'Single-column structure optimized for students and early-career applicants.',
    'free',
    4
  ),
  (
    'creative-split',
    'Creative Split',
    'creative',
    'Editorial header with an asymmetric skills sidebar while preserving linear DOM reading order.',
    '/templates/creative-split.svg',
    '{"columns": 2, "headerStyle": "left", "accentRule": true}'::jsonb,
    'Two-column visual layout built with linear source order; best suited for design and digital portfolios.',
    'pro',
    5
  ),
  (
    'executive-serif',
    'Executive Serif',
    'executive',
    'Authoritative serif typography suited for senior leadership and advisory resumes.',
    '/templates/executive-serif.svg',
    '{"columns": 1, "headerStyle": "center", "accentRule": true}'::jsonb,
    'Single-column executive hierarchy with clean multi-page break controls.',
    'pro',
    6
  )
on conflict (id) do nothing;
