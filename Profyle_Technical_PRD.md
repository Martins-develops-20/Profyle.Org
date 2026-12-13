# PROFYLE
## Technical Product Requirements Document (Technical PRD)

**Document version:** 1.0  
**Source PRD:** [Profyle_PRD_v2.md](file:///c:/Users/Admin/OneDrive/Documents/Profyle/Profyle_PRD_v2.md) (v2.0)  
**Target release scope:** Phase 0 (Foundation) & Phase 1 (Core MVP), with Phase 2/3 extension seams  
**Target stack:** Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui + Radix UI, Supabase (PostgreSQL, Auth, Storage, RLS), Google Gemini API (`@google/genai`), Playwright/Chromium, Vercel  

---

## 1. Purpose, Scope & Architectural Principles

This document translates the product requirements in [Profyle_PRD_v2.md](file:///c:/Users/Admin/OneDrive/Documents/Profyle/Profyle_PRD_v2.md) into concrete technical architecture, data models, API contracts, AI guardrails, rendering pipelines, security controls, and verification criteria.

### 1.1 Scope Boundaries

| Phase | Included in This Technical Spec | Architectural Posture |
|---|---|---|
| **Phase 0 — Foundation** | Auth, DB schema, RLS, private storage, canonical resume JSON schema, shared HTML/CSS template + PDF prototype | Build and validate first (de-risks PDF parity & schema early) |
| **Phase 1 — Core MVP** | Marketing site, Auth & onboarding, Dashboard & My Resumes, Guided AI intake, Template-first creation, Structured 3-panel/mobile editor, Contextual AI assistant, Live preview, Debounced autosave & undo/redo, PDF export (A4 & US Letter) + validation, Sanitized analytics & Sentry | Full implementation specification |
| **Phase 2 — Improvement** | PDF/DOCX upload & parsing, ATS/resume analysis, Job-description matching, DOCX export, Resume version history, Billing/Subscriptions | **Deferred from MVP build**, but DB tables, schema hooks, and service boundaries are specified so Phase 1 does not paint the codebase into a corner |
| **Phase 3 — Career Toolkit** | Cover letters, LinkedIn, tracker, portfolio, interview prep | Out of scope; accommodated via modular `user_id`-scoped domain tables later |

### 1.2 Core Engineering Tenets (Mapped to Product Principles)

1. **Content-Presentation Separation:** Resumes are stored as a single canonical JSON document (`content_json`) plus constrained style tokens (`design_config`). Switching templates never mutates user content.
2. **Single-Source Rendering Parity:** The live browser preview and server-side PDF generator execute the exact same React/HTML+CSS template components and web-font declarations.
3. **Truth-First AI Pipeline:** AI endpoints never auto-write directly to `resumes.content_json`. All AI outputs are schema-validated via Zod, grounded in confirmed facts, and returned as reviewable suggestions or clarifying follow-up questions.
4. **Defense-in-Depth Ownership:** Every user record and file is protected by server-side session verification **and** Supabase PostgreSQL Row Level Security (RLS) / Storage policies.
5. **Zero PII in Telemetry:** Resume text, contact fields, and prompts are excluded from analytics payloads and scrubbed from error-monitoring logs.

---

## 2. System Architecture

### 2.1 High-Level Component Topology

```mermaid
flowchart TB
    subgraph Client["Browser / Next.js Client (React 19 / TypeScript)"]
        UI["Marketing & App Router UI<br/>(Tailwind + shadcn/ui + Radix)"]
        EditorState["Editor Store<br/>(Undo/Redo + Debounced Autosave)"]
        Preview["Live HTML/CSS Preview<br/>(Shared Template Renderer)"]
    end

    subgraph Server["Next.js Server Layer (Vercel / Node.js Runtime)"]
        MW["Middleware<br/>(Supabase SSR Session Refresh & Route Guard)"]
        API["Route Handlers & Server Actions<br/>(Zod Validation, Rate Limit, AuthZ)"]
        AIOrch["AI Orchestration Service<br/>(Versioned Prompts, Grounding, Structured Output)"]
        PDFSvc["PDF Generation & Validation Service<br/>(Playwright / Chromium HTML-to-PDF)"]
    end

    subgraph Data["Supabase Platform"]
        Auth["Supabase Auth<br/>(Email/Pass, Reset, Optional OAuth)"]
        PG["PostgreSQL + RLS<br/>(profiles, resumes, templates, ai_intake_sessions, ai_usage_logs)"]
        Storage["Private Storage Buckets<br/>(resume-exports; Phase 2: resume-uploads)"]
    end

    subgraph External["External Services"]
        Gemini["Google Gemini API<br/>(gemini-4-hydrogen / Structured Outputs)"]
        Email["Resend<br/>(Transactional Email)"]
        PostHog["PostHog<br/>(Sanitized Product Events)"]
        Sentry["Sentry<br/>(PII-Scrubbed Errors)"]
    end

    UI --> EditorState
    EditorState --> Preview
    UI --> MW
    EditorState -->|"HTTPS JSON (Debounced PATCH)"| API
    MW --> API
    API --> AIOrch
    API --> PDFSvc
    API --> PG
    API --> Storage
    MW --> Auth
    AIOrch --> Gemini
    PDFSvc -->|"Shared Template SSR"| Preview
    PDFSvc --> Storage
    Auth --> Email
    UI --> PostHog
    API --> PostHog
    Server --> Sentry
    Client --> Sentry
```

### 2.2 Runtime & Deployment Topology

| Component | Recommended Runtime | Key Technical Constraints & Notes |
|---|---|---|
| **Web App & API** | Next.js App Router on Vercel (Node.js runtime for API routes) | Avoid Edge Runtime for routes that call `@google/genai` SDK, PDF rendering, or full Supabase server admin operations unless explicitly stateless. |
| **PDF Rendering** | **Phase 0 decision gate:** Test `playwright-core` + `@sparticuz/chromium` inside a dedicated Vercel Function (`maxDuration: 30s`, `memory: 2048MB+`). | If Chromium bundle size (~50–70MB compressed) or cold-start latency (>4s) degrades reliability on Vercel, isolate `PDFSvc` into a small stateless containerized Node/Playwright worker (e.g., Fly.io / Cloud Run / Railway) invoked over signed internal HTTP by Next.js. Keep `PDFSvc` behind an internal interface (`generatePdf(resumeSnapshot): Promise<PdfResult>`) so the deployment target can swap without touching app code. |
| **Rate Limiting** | Upstash Redis (sliding window) or PostgreSQL atomic counter fallback | Upstash Redis is preferred for low-latency API rate limiting across serverless instances; a Postgres `rate_limits` / `ai_usage_logs` window query is acceptable for initial low-traffic MVP if Redis is deferred. |
| **Environments** | `local` (Supabase CLI + local Next.js), `staging` (Vercel Preview + Staging Supabase), `production` | Separate Supabase projects, Gemini API keys, and storage buckets per environment. |

---

## 3. Canonical Resume Data Model & Database Schema

### 3.1 Canonical Resume JSON Schema (`content_json` v1)

All templates consume one canonical, template-agnostic JSON structure validated with Zod on both client forms and server writes.

```typescript
// Shared canonical types (packages/schema/resume.ts or src/lib/schemas/resume.ts)

export type PageSize = "A4" | "LETTER";

export type BuiltInSectionType =
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "awards"
  | "volunteer"
  | "publications"
  | "custom";

export interface ResumeContact {
  fullName: string;          // required for export readiness, min 1 char
  headline: string;          // Professional headline / target role
  email: string;
  phone?: string;
  location?: string;         // e.g. "London, UK" or "Austin, TX"
  website?: string;
  linkedin?: string;
  github?: string;
  customLinks: Array<{
    id: string;              // UUID
    label: string;
    url: string;
  }>;
}

export interface ExperienceItem {
  id: string;                // UUID
  role: string;
  company: string;
  location?: string;
  employmentType?: string;   // e.g. "Full-time", "Freelance", "Internship"
  startDate?: string;        // Free-formatted or YYYY-MM normalized display string
  endDate?: string;          // e.g. "2025-03" or null when isCurrent = true
  isCurrent: boolean;
  bullets: Array<{
    id: string;
    text: string;
  }>;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
  gradeOrGpa?: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  category: string;          // e.g. "Languages", "Design Tools", "Core Competencies"
  items: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  role?: string;
  url?: string;
  startDate?: string;
  endDate?: string;
  summary?: string;
  bullets: Array<{ id: string; text: string }>;
  technologies: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency?: string;      // e.g. "Native", "Fluent", "Professional Working"
}

export interface AwardItem {
  id: string;
  title: string;
  issuer?: string;
  date?: string;
  description?: string;
}

export interface VolunteerItem {
  id: string;
  role: string;
  organization: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  isCurrent: boolean;
  bullets: Array<{ id: string; text: string }>;
}

export interface PublicationItem {
  id: string;
  title: string;
  publisherOrVenue?: string;
  date?: string;
  url?: string;
  description?: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  dateRange?: string;
  description?: string;
  bullets: Array<{ id: string; text: string }>;
}

export type ResumeSection =
  | { id: string; type: "summary"; title: string; visible: boolean; content: { text: string } }
  | { id: string; type: "experience"; title: string; visible: boolean; items: ExperienceItem[] }
  | { id: string; type: "education"; title: string; visible: boolean; items: EducationItem[] }
  | { id: string; type: "skills"; title: string; visible: boolean; displayMode: "grouped" | "inline"; groups: SkillGroup[] }
  | { id: string; type: "projects"; title: string; visible: boolean; items: ProjectItem[] }
  | { id: string; type: "certifications"; title: string; visible: boolean; items: CertificationItem[] }
  | { id: string; type: "languages"; title: string; visible: boolean; items: LanguageItem[] }
  | { id: string; type: "awards"; title: string; visible: boolean; items: AwardItem[] }
  | { id: string; type: "volunteer"; title: string; visible: boolean; items: VolunteerItem[] }
  | { id: string; type: "publications"; title: string; visible: boolean; items: PublicationItem[] }
  | { id: string; type: "custom"; title: string; visible: boolean; items: CustomSectionItem[] };

export interface ResumeContentV1 {
  schemaVersion: 1;
  contact: ResumeContact;
  /** Ordered list of sections; supports reordering, hiding, and multiple custom sections */
  sections: ResumeSection[];
}
```

#### Design Config Schema (`design_config` v1)

Design controls are constrained to verified tokens so users cannot produce unreadable or broken exports:

```typescript
export interface ResumeDesignConfigV1 {
  fontFamily: "inter" | "plus-jakarta" | "georgia" | "ibm-plex-serif" | "dm-sans";
  fontSizeScale: "compact" | "standard" | "comfortable"; // maps to e.g. 9.5pt / 10.5pt / 11.5pt body
  lineSpacing: "tight" | "normal" | "relaxed";           // maps to 1.25 / 1.4 / 1.55
  sectionSpacing: "compact" | "normal" | "spacious";
  accentColor: string;                                   // validated hex from curated accessible palette
  headerAlignment: "left" | "center";
  dateFormat: "MMM YYYY" | "MM/YYYY" | "YYYY";
  showIcons: boolean;
}
```

### 3.2 PostgreSQL Schema (Supabase)

```sql
-- Enable pgcrypto/uuid extensions (enabled by default on Supabase)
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

-- 2. TEMPLATES (Catalog managed by Profyle)
create table public.templates (
  id text primary key, -- stable slug e.g. 'modern-clarity', 'executive-serif'
  name text not null,
  category text not null check (category in (
    'professional', 'minimal', 'modern', 'creative', 'executive', 'academic', 'entry_level'
  )),
  description text not null,
  thumbnail_url text not null,
  layout_config jsonb not null, -- column layout, default design_config, supported overrides
  readability_notes text not null,
  supported_page_sizes text[] not null default array['A4', 'LETTER'],
  plan_tier text not null default 'free' check (plan_tier in ('free', 'pro')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. RESUMES (Core user documents)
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
  revision integer not null default 1, -- optimistic concurrency token
  last_autosaved_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_resumes_user_active on public.resumes(user_id, updated_at desc)
  where deleted_at is null;

-- 4. AI INTAKE SESSIONS (Persists guided "Build with AI" progress across reloads)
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

-- 5. AI USAGE LOGS (Quota enforcement & cost monitoring - NO resume PII)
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

-- 6. RESUME EXPORTS (Audit & validation metadata for PDF exports)
create table public.resume_exports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  resume_id uuid not null references public.resumes(id) on delete cascade,
  format text not null default 'pdf' check (format in ('pdf', 'docx')),
  page_size text not null check (page_size in ('A4', 'LETTER')),
  filename text not null,
  storage_path text, -- private bucket path if cached/stored, null if streamed directly
  page_count integer,
  file_size_bytes integer,
  validation_checks jsonb not null default '{}'::jsonb, -- { fontsLoaded, hasTextLayer, overflowDetected }
  status text not null check (status in ('processing', 'completed', 'failed')),
  error_code text,
  created_at timestamptz not null default now()
);

create index idx_resume_exports_user on public.resume_exports(user_id, created_at desc);
```

#### Phase 2 Reserved Tables (Do Not Implement UI/Endpoints in MVP, Keep Schema Clean)
- `resume_versions (id, resume_id, version_number, content_json, design_config, created_at)` — triggered on manual snapshots or major milestone saves.
- `uploaded_sources (id, user_id, storage_path, original_filename, mime_type, file_size_bytes, parse_status, extracted_json, retention_expires_at, created_at)`.
- `subscriptions (id, user_id, provider, provider_customer_id, provider_subscription_id, plan_tier, status, current_period_end, updated_at)`.

### 3.3 Row Level Security (RLS) & Storage Policies

Enable RLS on **every** public table:

```sql
alter table public.profiles enable row level security;
alter table public.templates enable row level security;
alter table public.resumes enable row level security;
alter table public.ai_intake_sessions enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.resume_exports enable row level security;

-- Profiles: users can view/update only their own profile
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Templates: authenticated or public read for active templates; no client writes
create policy "templates_select_active" on public.templates
  for select using (is_active = true);

-- Resumes: strict owner-only CRUD (excluding soft-deleted on select unless trash view added)
create policy "resumes_select_own" on public.resumes
  for select using (auth.uid() = user_id and deleted_at is null);
create policy "resumes_insert_own" on public.resumes
  for insert with check (auth.uid() = user_id);
create policy "resumes_update_own" on public.resumes
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "resumes_delete_own" on public.resumes
  for delete using (auth.uid() = user_id);

-- AI Intake Sessions: owner-only CRUD
create policy "intake_all_own" on public.ai_intake_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- AI Usage Logs: owner read-only; inserts via service role / server route only
create policy "ai_usage_select_own" on public.ai_usage_logs
  for select using (auth.uid() = user_id);

-- Resume Exports: owner read-only; inserts/updates via server route
create policy "exports_select_own" on public.resume_exports
  for select using (auth.uid() = user_id);
```

**Storage Buckets:**
- `resume-exports` (Private): Path convention `{user_id}/{resume_id}/{export_id}.pdf`. Served only via short-lived signed URLs (e.g., 5 minutes TTL) or direct authenticated binary stream with `Content-Disposition: attachment`.
- Retention policy: Purge generated export objects older than 24 hours (or stream directly and skip persistent storage if not needed for download history) to minimize stored PII.

---

## 4. Authentication, Authorization & Privacy Engineering

### 4.1 Auth Flow (`@supabase/ssr`)
- **Providers (MVP):** Email + Password (with email verification & password reset flow). Optional Google OAuth enabled via Supabase Auth config without changing app data model.
- **Session Handling:** HTTP-only cookies managed by `@supabase/ssr`. Next.js `middleware.ts` refreshes tokens on protected routes (`/dashboard`, `/resumes/*`, `/create/*`, `/settings/*`, `/api/*` excluding `/api/health` and public webhooks).
- **Profile Provisioning:** PostgreSQL `after insert on auth.users` trigger creates the corresponding `public.profiles` row atomically so onboarding never encounters a missing profile.

### 4.2 Privacy & Data Deletion Controls
- **AI Processing Notice & Consent:** During onboarding (or first AI action), record `ai_processing_consent_at` in `profiles` after displaying a plain-language notice explaining how submitted resume text is processed by Google Gemini solely to generate/improve resume content. *(Production privacy note: Google AI Studio's Free Tier may allow prompt/response review to improve Google products; upgrade the production Google Cloud billing project to a Paid Tier before handling real user PII at scale so inputs are excluded from training.)*
- **Resume Deletion:** Sets `deleted_at = now()` initially (or hard deletes immediately on user confirm), then permanently purges rows and associated Storage objects within the defined retention window (recommended technical default: 30 days soft-delete or immediate hard delete on explicit delete—confirm in Open Decisions).
- **Account Deletion (`DELETE /api/account`):**
  1. Verifies recent re-authentication or explicit confirmation phrase.
  2. Deletes all objects under `{user_id}/` in Supabase Storage.
  3. Calls Supabase Admin `auth.admin.deleteUser(userId)`, cascading deletes to `profiles`, `resumes`, `ai_intake_sessions`, `ai_usage_logs`, and `resume_exports`.

---

## 5. API & Server Action Contracts

All endpoints require an authenticated Supabase session (unless noted), validate request bodies with Zod, enforce ownership (`user_id = session.user.id`), and return a uniform error envelope:

```json
{
  "error": {
    "code": "VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | RATE_LIMITED | QUOTA_EXCEEDED | AI_UNAVAILABLE | EXPORT_VALIDATION_FAILED",
    "message": "Human-readable explanation",
    "retryable": true,
    "details": {}
  }
}
```

### 5.1 Core Endpoints

| Endpoint | Method | Purpose | Key Input / Output & Behavior |
|---|---|---|---|
| `/api/health` | `GET` | Uptime & readiness check | Public. Checks DB connectivity; returns `{ ok: true, timestamp }`. |
| `/api/profile` | `GET`, `PATCH` | Read/update user profile & onboarding preferences | Updates `full_name`, `default_page_size`, `onboarding_completed`, `ai_processing_consent_at`. |
| `/api/account` | `DELETE` | Account & data deletion | Triggers storage purge + `auth.admin.deleteUser`. |
| `/api/templates` | `GET` | List active templates | Optional query `?category=modern`. Returns template metadata, thumbnails, `layout_config`, `readability_notes`, `plan_tier`. |
| `/api/resumes` | `GET` | List user's resumes | Supports `?search=&limit=&cursor=`. Returns lightweight summary cards (excludes heavy `content_json` except header preview fields). |
| `/api/resumes` | `POST` | Create empty/template-initialized resume | Accepts `{ title, targetRole, templateId, pageSize, creationMethod, contentJson? }`. Checks Free plan saved-resume limit if enabled. Returns `201` with full resume. |
| `/api/resumes/[id]` | `GET` | Fetch single resume | Returns full `content_json`, `design_config`, `revision`, `template_id`. |
| `/api/resumes/[id]` | `PATCH` | Autosave / manual save | Accepts `{ expectedRevision, title?, targetRole?, templateId?, pageSize?, contentJson?, designConfig? }`. Performs atomic update `WHERE id = $1 AND user_id = $2 AND revision = $3`, incrementing `revision`. Returns `409 CONFLICT` with latest server state if stale tab overwrites. |
| `/api/resumes/[id]` | `DELETE` | Delete resume | Soft-deletes or hard-deletes resume owned by user. |
| `/api/resumes/[id]/duplicate` | `POST` | Duplicate resume | Clones `content_json`, `design_config`, `template_id`, sets title `"Copy of <title>"`, resets `revision = 1`. |
| `/api/ai/intake/sessions` | `GET`, `POST` | Create or resume guided AI intake session | Saves step-by-step intake answers so users never lose progress on refresh. |
| `/api/ai/intake/sessions/[id]/analyze` | `POST` | Evaluate intake answers & ask follow-ups | Identifies vague descriptions or missing target-role evidence; returns up to 3 targeted clarifying questions. |
| `/api/ai/intake/sessions/[id]/generate` | `POST` | Generate initial `ResumeContentV1` draft | Requires `confirmedFacts: true`. Generates grounded `content_json`, validates against `ResumeContentV1Schema`, creates a new `resumes` row, marks session `completed`. |
| `/api/ai/assist` | `POST` | Contextual writing assistance inside editor | See Section 6.2 for action types and response contract. |
| `/api/resumes/[id]/export/pdf` | `POST` | Render, validate, and return PDF | Accepts `{ filename?, pageSize? }`. Renders HTML -> Playwright PDF -> runs validation checks -> logs `resume_exports` -> returns binary `application/pdf` stream (or short-lived signed URL). |

---

## 6. AI Orchestration, Grounding & Guardrails

### 6.1 Architectural Safeguards Against Hallucination

Per PRD Section 1.4 (*Truth before polish* / *Human approval*) and Section 7.4:

1. **System Prompt Contract (Versioned in `src/lib/ai/prompts/`):**
   - Explicitly instructs the model: *"You are an editor and career-writing assistant. Use ONLY facts, dates, employers, titles, tools, credentials, and metrics explicitly provided by the user. Never invent numbers, percentages, employers, job titles, dates, degrees, certifications, or unmentioned skills. If a metric or outcome would strengthen a bullet, ask the user a follow-up question or insert a clear placeholder prompt in the explanation—never fabricate a number."*
2. **Structured Output Enforcement:**
   - All Gemini API calls (`@google/genai`) use `responseMimeType: "application/json"` with `responseJsonSchema` matching our Zod output contract (`ModelOutputSchema`).
   - Server parses `response.text` and validates every response with Zod before returning to the client. Malformed responses trigger 1 automatic retry or return `AI_UNAVAILABLE`.
3. **Non-Destructive Suggestion Payload:**
   - The AI service **never** writes directly to `resumes.content_json` during editing. It returns a typed suggestion envelope:

```typescript
export interface AiAssistResponse {
  requestId: string;
  actionType: AiAssistAction;
  model: string;
  promptVersion: string;
  suggestions: Array<{
    id: string;
    label: string;              // e.g., "Concise", "Detailed", "Action-oriented"
    proposedText: string;       // or proposed string[] for bullet lists / skill groups
    rationale: string;          // brief explanation of why this improves clarity
  }>;
  followUpQuestions: string[];  // questions to uncover missing impact/context
  unconfirmedInferences: Array<{
    skillOrClaim: string;
    reason: string;             // e.g., "Mentioned React project; confirm if TypeScript should be listed"
  }>;                           // UI must render explicit confirmation checkbox before adding
  missingInfoWarnings: string[];
}
```

### 6.2 Supported MVP AI Actions

| `actionType` | Context Passed to Model | Output Shape |
|---|---|---|
| `draft_summary` | Target role + confirmed experience, skills, projects, education | 2–3 summary alternatives + missing info warnings |
| `rewrite_clarity` | Target field text + role context | 2–3 clearer, tightened rewrites + rationale |
| `fix_grammar` | Target field text | Corrected text + summary of fixes |
| `notes_to_bullets` | Rough user notes + role/company | Structured bullet list + follow-up questions for unquantified outcomes |
| `stronger_verbs` | Existing bullet(s) + target role | Bullet alternatives with stronger grounded action verbs |
| `tone_variant` | Existing text + desired tone (`concise` \| `detailed` \| `confident`) | Tailored rewrite preserving factual scope |
| `assist_follow_up` | Specific section/bullet + target role | 2–3 targeted probing questions to help user surface real evidence |
| `suggest_skills` | Confirmed experience, projects, education, target role | Candidate skills split into `directlyEvidenced` vs `unconfirmedInferences` (requires user check-off) |

### 6.3 Quotas, Rate Limits & Resilience
- **Per-Minute Rate Limit:** e.g., 10 AI requests / minute / user (`429 RATE_LIMITED` with `Retry-After` header).
- **Plan Allowance:** Configurable monthly or daily quota checked against `ai_usage_logs` where `status = 'success'` (e.g., Free tier cap configurable via env/config table without code deploy).
- **Timeouts & Retries:** 20s timeout for contextual assist; 45s timeout for full draft generation. Abort signals cleanly handled so slow AI calls never block manual editing or autosave.
- **Cost & Model Governance:** Store `prompt_version` (e.g., `assist.v1.0`) and `model` (defaulting to **`gemini-4-hydrogen`** on the Gemini API Free Tier—with optional `gemini-3.5-flash-lite` for ultra-low-overhead classification/extraction) in server config (`GEMINI_MODEL_ASSIST`, `GEMINI_MODEL_DRAFT`). Note that Gemini Free Tier limits apply per Google Cloud project (RPM/RPD), so enforce application-level rate limiting alongside provider `429` handling.

---

## 7. Resume Editor, State Management & Shared Template Renderer

### 7.1 Shared Rendering Engine (Preview & PDF Parity)

```text
ResumeContentV1 + ResumeDesignConfigV1 + TemplateLayoutConfig
                          │
                          ▼
        <ResumeDocumentRenderer /> (Pure React + Tailwind/CSS Print Styles)
              ┌───────────┴───────────┐
              ▼                       ▼
   Client Live Preview       Server PDF Service
 (CSS transform scale to    (ReactDOMServer.renderToStaticMarkup
  fit viewport + visual      + embedded @font-face + @page size
  page-break indicators)     -> Playwright page.setContent -> page.pdf)
```

**Technical Rules for Template Components:**
1. Templates must use **pure, synchronous, deterministic React components** with zero browser-only APIs (`window`, `IntersectionObserver`, client hooks) inside `<ResumeDocumentRenderer />` so `renderToStaticMarkup` produces identical HTML on the server.
2. **Physical Units:** Use `mm` / `in` page containers (`210mm × 297mm` for A4; `8.5in × 11in` for US Letter) and `pt` / `rem` typography so preview wrapping matches Chromium print pagination.
3. **Pagination & Page Breaks:**
   - Apply CSS `break-inside: avoid` / `page-break-inside: avoid` on individual experience/education entry blocks and headings (`break-after: avoid` on section headers) to prevent orphan headings or split short bullets.
   - Multi-page preview estimates page boundaries using fixed page-height guides (and optional measured DOM block heights on client) so users see where page 2 begins while editing.
4. **Font Loading:** Self-host curated fonts (e.g., via `@fontsource` or `/public/fonts/*.woff2`) and inline/serve them locally to Playwright so PDF generation never depends on external CDN availability or suffers font-fallback shifts.
5. **Initial Launch Template Set (Technical Spec for 5–6 Curated Templates):**
   - `modern-clarity` (Modern — single column, subtle accent rule)
   - `professional-classic` (Professional — traditional hierarchy, serif/sans pairing)
   - `minimal-mono` (Minimal — high whitespace, restrained typography)
   - `entry-focus` (Entry-level — highlights education, projects, and skills cleanly)
   - `creative-split` (Creative — asymmetric header / balanced two-column with verified single-flow DOM reading order for ATS parsability)
   - `executive-serif` (Executive — authoritative summary & leadership layout)

### 7.2 Editor State, Undo/Redo & Autosave Engine

- **Client State Store (Zustand + Immer):**
  - Holds `document` (`contentJson`, `designConfig`, `templateId`, `pageSize`, `title`, `targetRole`), `serverRevision`, `saveStatus` (`idle` | `saving` | `saved` | `error` | `conflict`), and `history` (`past[]`, `future[]`, capped at 50 entries).
  - Rapid keystrokes coalesce into a single undo entry via a ~500ms typing-burst threshold so `Ctrl+Z` undoes meaningful edits rather than single characters.
- **Autosave Pipeline:**
  - Subscribes to `document` mutations with a **1,200ms debounce**.
  - Fires `PATCH /api/resumes/[id]` with `expectedRevision`.
  - If an edit happens while a save is in-flight, marks `pendingResave = true` and dispatches the follow-up `PATCH` immediately after the in-flight request resolves.
  - Registers `visibilitychange` (when `hidden`) and `beforeunload` warning if `saveStatus !== 'saved'`.
  - On network failure: retains local dirty state in `localStorage` backup keyed by `resume:{id}:draft` (cleared upon successful server save) and surfaces a prominent **Save failed — Retry** button.
- **Drag-and-Drop Reordering (`dnd-kit`):**
  - Supports keyboard reordering (`KeyboardSensor` + `sortableKeyboardCoordinates`) and pointer drag for both top-level `sections[]` and nested repeatable `items[]`.

### 7.3 Responsive Editor Layout

| Breakpoint | Layout Pattern | Key Behaviors |
|---|---|---|
| **Desktop (`>= 1024px`)** | 3-panel layout (`Left: 360–420px Section/Form Editor`, `Center: Scaled Live Preview`, `Right: 280–320px Template & Design`) + Top Toolbar | Independent scrollable left/right panels; center preview auto-scales (`ResizeObserver`) with zoom toggle (`Fit`, `75%`, `100%`). |
| **Tablet (`768px–1023px`)** | 2-panel (`Editor` + `Preview`) with Design controls in a slide-over drawer | Keeps core editing and live preview visible side-by-side. |
| **Mobile (`< 768px`)** | Single-column with sticky top bar (`Title`, `Save state`, `Export`) and bottom/top segmented switcher (`Content` \| `Preview` \| `Design`) | Never compresses 3 panels horizontally. Contextual AI opens in a bottom sheet (`Radix Dialog` / drawer). |

---

## 8. PDF Export & Pre-Download Validation Pipeline

### 8.1 Export Execution Flow

1. User clicks **Download PDF** (with editable filename defaulted to `{FullName}_{TargetRole}_Resume.pdf`, sanitized via strict allowlist `[^a-zA-Z0-9_-]`).
2. Client flushes any pending debounced autosave (`await flushSave()`) so the exported PDF always reflects the latest keystroke.
3. Client calls `POST /api/resumes/[id]/export/pdf`.
4. Server verifies ownership, fetches latest resume + template config, creates a `resume_exports` row (`status: 'processing'`).
5. Server renders full standalone HTML document (`<!DOCTYPE html>...`) embedding self-hosted CSS and `@font-face` rules.
6. Playwright Chromium loads HTML (`page.setContent(html, { waitUntil: 'networkidle' })`), awaits `page.evaluate(() => document.fonts.ready)`, and runs **DOM Pre-Flight Validation** before printing.
7. Server calls `page.pdf({ format: pageSize === 'A4' ? 'A4' : 'Letter', printBackground: true, preferCSSPageSize: true })`.
8. Server runs **PDF Binary Validation** and updates `resume_exports` (`completed` or `failed`), then streams the PDF with `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="..."`, `Cache-Control: no-store`.

### 8.2 Automated Export Validation Checks (PRD Section 7.9 & 11)

| Check | Method | Failure Handling |
|---|---|---|
| **Font Loading** | `await page.evaluate(() => document.fonts.status === 'loaded')` + check every expected font face loaded | Fail export with retryable error & Sentry alert (never silently export broken system fallback fonts) |
| **Horizontal Overflow / Clipping** | Evaluate `document.documentElement.scrollWidth <= document.documentElement.clientWidth` and check section bounding boxes against page width | Log warning + return actionable validation error if severe clipping detected |
| **Binary Integrity & Page Count** | Verify buffer starts with `%PDF-`, size > 1KB, and parse page count (e.g., lightweight `pdf-lib` read) | Fail if 0 pages or corrupt header |
| **Selectable Text Layer (ATS Readability)** | Ensure rendered page contains real DOM text nodes (no accidental `<canvas>`/SVG-only text rendering) and non-empty text stream | Fail in CI visual/PDF regression suite if text extraction returns empty |

---

## 9. Non-Functional Requirements, Security, Accessibility & Observability

### 9.1 Performance Targets

| Operation | Target (p95) | Engineering Mechanism |
|---|---|---|
| Form typing -> store update | `< 16ms` | Local Zustand state; React Hook Form uncontrolled/isolated field updates |
| Content edit -> Live Preview update | `< 50ms` | Memoized template section components (`React.memo` per section) |
| Debounced Autosave `PATCH` | `< 400ms` | Single indexed `resumes` row update; minimal JSON payload |
| Contextual AI Assist (`/api/ai/assist`) | `< 4s` (first response) | Lightweight prompt context (only relevant section + summary facts), fast model tier |
| Guided AI Full Draft Generation | `< 12s` | Progress indicator with step feedback |
| PDF Generation & Download | `< 6s` | Warm Chromium browser instance reuse within worker lifecycle when available |

### 9.2 Accessibility (WCAG 2.2 AA) & Brand Token Verification

- **Keyboard Navigation:** All editor actions, section reordering (`dnd-kit` keyboard sensor), template gallery selection, and AI suggestion review (`Accept` / `Reject` / `Edit`) must be 100% keyboard-operable with visible `:focus-visible` rings (`#7655F6`).
- **Color Contrast Audit Requirement (Action Item):**
  - PRD Section 9.2 proposes Electric Violet `#7655F6` and Muted Gray `#858593` on `#FFFFFF` / `#F7F7FA`.
  - `#7655F6` on `#FFFFFF` has an approximate contrast ratio around ~4.4:1 (borderline for normal-sized text under WCAG AA 4.5:1), and `#858593` on `#FFFFFF` is ~3.6:1 (fails 4.5:1 for normal text).
  - **Technical Rule:** Enforce WCAG 2.2 AA contrast in Tailwind design tokens: use Deep Violet (`#5935D5`, >7:1) for violet text/links on light backgrounds, reserve `#7655F6` for large buttons/bold white-text fills (or verify exact white-on-`#7655F6` ratio and darken button fill to `#6441EC` / `#5935D5` if needed), and darken muted body/helper text token (e.g., `#636370`) to guarantee `>= 4.5:1`.
- **Non-Color Status Indicators:** Save status, validation errors, and AI-generated labels must pair color with explicit icons and text labels.

### 9.3 Analytics & Error Monitoring (Strict Privacy Redaction)

- **PostHog Event Allowlist (No PII):**
  - `sign_up_completed` (`method`: email | oauth)
  - `onboarding_completed` (`persona_goal` if collected, `page_size`)
  - `resume_creation_started` (`entry_point`)
  - `creation_method_selected` (`method`: ai_guided | template)
  - `ai_intake_step_completed` (`step_name`)
  - `ai_draft_generated` (`template_id`, `section_count`)
  - `ai_assist_requested` (`action_type`)
  - `ai_suggestion_resolved` (`action_type`, `outcome`: accepted | edited | rejected | regenerated)
  - `template_selected` (`template_id`, `context`: create | switch)
  - `resume_saved` (`trigger`: autosave | manual)
  - `pdf_export_started` (`template_id`, `page_size`)
  - `pdf_export_completed` (`template_id`, `page_size`, `page_count`, `duration_ms`)
  - `pdf_export_failed` (`error_code`)
- **Sentry Redaction:** Configure `beforeSend` and `beforeBreadcrumb` hooks to strip request bodies, `Authorization` headers, cookies, `content_json`, email addresses, and Gemini prompt payloads before events leave the runtime.

---

## 10. Testing & Quality Assurance Strategy

| Layer | Tooling | Mandatory Coverage |
|---|---|---|
| **Unit Tests** | Vitest | Zod schema validation (`ResumeContentV1`, `ResumeDesignConfigV1`), AI response parser & unconfirmed-inference detector, undo/redo history reducer, filename sanitizer, rate-limit window logic. |
| **API & Security Integration Tests** | Vitest + Local Supabase | Every API route (`401` unauthenticated, `403`/empty for cross-user RLS access, `409` stale revision conflict), mocked Gemini API responses verifying non-fabrication constraints and Zod fallback handling. |
| **PDF & Visual Regression Tests** | Playwright + `pdf-parse` / `pdfjs-dist` | Render all launch templates across: (1) minimal entry-level 1-page resume, (2) dense 2–3 page resume, (3) special characters/long URLs, in **both A4 and US Letter**. Assert zero horizontal overflow, loaded fonts, expected page breaks, and non-empty extracted text layer. |
| **End-to-End (E2E) User Flows** | Playwright | Journey A (Sign up -> Guided AI Intake -> Confirm facts -> Generate -> Edit -> Export PDF), Journey B (Template-first -> Edit/Reorder -> Switch template without data loss -> Export PDF), Journey D (Returning user -> Autosave recovery after simulated offline failure), tested on Desktop (`1440×900`) and Mobile (`390×844`). |
| **Accessibility** | `@axe-core/playwright` | Automated zero critical/serious WCAG 2.2 AA violations on Marketing Home, Dashboard, AI Intake, and Desktop/Mobile Resume Editor. |

---

## 11. Engineering Milestones & Open Decision Resolutions

### 11.1 Sequenced Build Plan

1. **Milestone 0 — Technical Foundation (Phase 0):**
   - Initialize Next.js + TypeScript + Tailwind + shadcn/ui + Zod schema package.
   - Provision Supabase project, migrations (`profiles`, `templates`, `resumes`, `ai_intake_sessions`, `ai_usage_logs`, `resume_exports`), RLS policies, and storage bucket.
   - Build `<ResumeDocumentRenderer />` + 1 prototype template + Playwright PDF pipeline proof-of-concept on target host (validate Vercel Chromium vs dedicated worker early).
2. **Milestone 1 — Auth, Dashboard & Core Editor (Phase 1A):**
   - Supabase SSR auth (sign-up, login, reset, middleware) + onboarding + privacy notice.
   - Dashboard & My Resumes (CRUD, duplicate, rename, delete).
   - 3-panel Desktop + Tabbed Mobile Editor, `dnd-kit` reordering, undo/redo, debounced autosave with `revision` conflict handling, and 4–6 launch templates.
3. **Milestone 2 — AI Workflows & Export Hardening (Phase 1B):**
   - Guided AI Intake (`ai_intake_sessions`) + fact-confirmation gate + initial draft generator.
   - Contextual AI Writing Assistant (`POST /api/ai/assist`) + diff/accept/reject/edit UI + unconfirmed-skill confirmation gate.
   - Full PDF validation checks, PostHog/Sentry integration (with PII scrubbing), WCAG 2.2 AA audit, E2E + PDF regression suite.
4. **Milestone 3 — Phase 2 Extensions (Post-MVP):**
   - Upload & Parse pipeline (`uploaded_sources` + extraction review UI), ATS/JD Matching, DOCX export, Resume Version History, Stripe/Paystack Billing (`subscriptions`).

### 11.2 Technical Defaults Recommended for PRD Open Decisions (Section 16)

To unblock Phase 0 development while product discovery finalizes business choices:

| PRD Open Decision | Recommended Technical Default | Configurable / Reversible? |
|---|---|---|
| **3. Onboarding style** | Guided multi-step structured form with optional AI follow-up questions (`ai_intake_sessions`) | Yes (UI flow only; shares same API) |
| **4. Launch template set** | 6 templates across Professional, Modern, Minimal, Entry-level, Creative, Executive | Yes (DB `templates` table + React registry) |
| **5. Free tier limits** | Config-driven limits (e.g., env/feature config: `FREE_MAX_RESUMES=3`, `FREE_MONTHLY_AI_ACTIONS=25`) enforced server-side | Yes (zero code change to adjust) |
| **7. Data retention** | Soft-deleted resumes purged after 30 days via scheduled cron; exported PDFs streamed directly (0-day retention) or purged after 24h; account deletion purges immediately | Yes (cron retention parameter) |
| **9. AI model policy** | Abstracted behind `src/lib/ai/service.ts` (`gemini-4-hydrogen` default on Gemini Free Tier; Paid Tier recommended before public PII launch for zero-training data handling) | Yes (per-action model config via env) |
| **10. Brand accessibility** | Use `#5935D5` for violet text/links and darken muted gray token to `#636370` for WCAG 2.2 AA compliance while preserving `#7655F6` for brand accents/fills | Yes (CSS custom properties) |
