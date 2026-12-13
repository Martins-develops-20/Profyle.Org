# PROFYLE
## Product Requirements Document (PRD)

**Document version:** 2.0  
**Status:** Product definition for MVP planning  
**Product category:** AI-powered resume builder and career productivity SaaS  
**Platform:** Responsive web application, desktop-first and mobile-friendly  
**Primary language at launch:** English (proposed; confirm during discovery)  
**Brand tagline:** *Your experience. Your story. Your next opportunity.*

---

# 1. Executive Summary

Profyle is an AI-powered resume-building platform that helps people turn their real professional experience into clear, compelling, well-structured resumes.

Users can build a resume through a guided AI workflow, start from a professionally designed template, or upload an existing resume and improve it. Profyle combines structured content editing, contextual AI writing support, live document preview, practical resume feedback, and reliable PDF export.

The product should make resume creation feel less intimidating without taking control away from the user. AI is an assistant, not an authority: it can improve expression and identify gaps, but it must never invent experience, qualifications, skills, achievements, or measurable results.

**Core product promise:** Profyle helps people present their professional value with clarity and confidence.

**MVP focus:** Create, edit, save, and download a professional resume with AI assistance.

## 1.1 Product vision

Become a trusted career-document workspace that helps people communicate their value at every stage of their professional journey.

## 1.2 Product mission

Make it easier for anyone to create a truthful, effective, and polished resume, regardless of their writing confidence or career stage.

## 1.3 Problem statement

Many people struggle to:
- Know what information belongs in a strong resume.
- Describe responsibilities as clear, outcome-focused experience.
- Communicate transferable skills or career changes.
- Tailor a resume to a specific role.
- Choose a professional layout without fighting complicated design controls.
- Keep formatting consistent while editing.
- Understand whether a resume is readable by common applicant-tracking systems (ATS).

Existing tools can produce generic AI copy, overwhelm users with design choices, or make users uncertain about what is factually accurate. Profyle addresses these issues through guided creation, contextual AI, transparent feedback, a simple editor, and professionally designed templates.

## 1.4 Product principles

1. **Truth before polish:** Never invent or exaggerate user credentials or outcomes.
2. **Human approval:** Users control every final change.
3. **Clarity over complexity:** Make the next step obvious.
4. **Content and design together:** Writing improvements should be visible in the document.
5. **Practical guidance:** Explain resume and ATS issues without promising a guaranteed score or interview.
6. **Privacy by default:** Resume content is personal data and must be protected.
7. **Accessible and responsive:** Core tasks should work with keyboard navigation and on common mobile devices.

---

# 2. Goals, Non-Goals and Success Criteria

## 2.1 Product goals

- Help a user create a professional resume with less effort.
- Support AI-guided, manual/template-based, and upload-based creation.
- Provide contextual AI writing support inside the editing experience.
- Offer a live preview that reflects content and design changes.
- Make resumes easy to save, duplicate, update, and export.
- Provide useful, explainable resume checks and job-description tailoring.
- Establish a foundation for future career tools.

## 2.2 MVP success criteria

A new user must be able to:
1. Create an account and reach a private dashboard.
2. Start a resume using AI or a template.
3. Add, edit, remove, and reorder resume sections.
4. Ask for AI writing assistance and review suggestions.
5. See a live preview of the document.
6. Save work and return to it later.
7. Export a readable PDF.

Resume upload and parsing, job-description matching, and DOCX export are recommended Phase 2 items unless implementation capacity allows them without delaying the core experience.

## 2.3 Non-goals for the initial release

Profyle is not initially:
- A job board or recruitment marketplace.
- An employer-facing applicant tracking system.
- A professional social network.
- An automated job application submission tool.
- A graphic design application with unrestricted canvas editing.
- A service that guarantees interviews, employment, or ATS success.

---

# 3. Target Audience and User Personas

The product should serve a broad audience, but MVP design and testing should prioritize the following personas.

## Persona 1 — The First-Time Applicant

**Profile:** Student, recent graduate, intern, or early-career candidate with limited formal work experience.

**Goals**
- Create a credible first resume.
- Understand what to include when work experience is limited.
- Present school projects, volunteering, internships, and transferable skills professionally.
- Avoid making the document look amateurish.

**Frustrations**
- Does not know how to write a professional summary.
- Believes a resume must be full of work experience.
- Struggles to describe projects and responsibilities.
- Is unsure which template is appropriate.

**Needs from Profyle**
- Guided questions and examples.
- Prompts for projects, coursework, volunteering, and transferable skills.
- Entry-level templates.
- Plain-language explanations of resume sections.

**Success moment:** The user creates and downloads a complete first resume without needing to understand resume formatting beforehand.

## Persona 2 — The Active Job Seeker

**Profile:** A professional currently applying for new roles and updating an existing resume.

**Goals**
- Improve an existing resume quickly.
- Tailor content to relevant job descriptions.
- Create multiple versions for different roles.
- Keep a consistent, professional presentation.

**Frustrations**
- Rewriting the same resume repeatedly.
- Unsure which achievements are most relevant.
- Generic AI suggestions that do not reflect their experience.
- Losing formatting when making changes.

**Needs from Profyle**
- Existing-resume import (Phase 2).
- Contextual rewriting and concise alternatives.
- Job-description comparison (Phase 2).
- Resume duplication and version management.
- Fast editing and reliable export.

**Success moment:** The user creates a targeted version of their resume and exports it without rebuilding the document from scratch.

## Persona 3 — The Career Switcher

**Profile:** A working professional moving into a new industry, role, or career path.

**Goals**
- Translate previous experience into relevant transferable strengths.
- Explain a non-linear career history clearly.
- Emphasize projects, skills, and outcomes relevant to a new role.
- Avoid being misrepresented by automated writing.

**Frustrations**
- Their previous job titles do not match the target role.
- They do not know which experience to emphasize.
- AI tools may overstate their qualifications.
- They need help identifying relevant evidence.

**Needs from Profyle**
- Target-role context during onboarding.
- Follow-up questions that uncover relevant evidence.
- Skills mapping based on confirmed experience.
- Clear distinction between suggestions and verified facts.

**Success moment:** The user can communicate the relevance of their real experience to a new career direction.

## Persona 4 — The Independent / Creative Professional

**Profile:** Freelancer, consultant, designer, developer, or creative professional who may need a resume alongside a portfolio.

**Goals**
- Present projects, clients, skills, and experience clearly.
- Choose a visually polished but readable template.
- Create role-specific versions for contracts or full-time roles.

**Frustrations**
- Traditional resume formats may not represent project-based work well.
- Too much visual styling can compromise readability.
- Re-entering project details for each application is repetitive.

**Needs from Profyle**
- Projects and freelance experience sections.
- Modern and creative templates with readable structure.
- Flexible section ordering.
- Reusable resume content.

**Success moment:** The user creates a polished resume that complements their portfolio and accurately represents project-based work.

## 3.1 MVP persona priority

| Priority | Persona | Why |
|---|---|---|
| Primary | Active Job Seeker | Strong recurring need to edit, tailor, and export |
| Primary | First-Time Applicant | Benefits directly from guided AI creation |
| Secondary | Career Switcher | High-value use case for contextual AI |
| Secondary | Independent / Creative Professional | Important template and project-section use case |

---

# 4. Core Use Cases

1. Create a resume from scratch with guided AI assistance.
2. Choose a template and manually enter information.
3. Improve a summary, experience bullet, or skills section with AI.
4. Change a template without losing resume content.
5. Save, duplicate, rename, and delete resumes.
6. Preview a resume and export it as PDF.
7. Upload an existing resume and convert it into editable content (Phase 2).
8. Compare a resume with a job description and receive truthful suggestions (Phase 2).

---

# 5. User Journey

## 5.1 Journey A — New user creates a resume with AI

| Stage | User action | Profyle response | User feeling / need |
|---|---|---|---|
| Discover | Visits the Profyle website | Explains the value and shows a clear CTA | “Can this help me?” |
| Start | Selects Get Started | Opens sign-up / login | Low friction |
| Onboard | Creates an account | Confirms account and opens onboarding | Trust and clarity |
| Choose path | Selects Build with AI | Explains what information will be needed | Confidence |
| Provide context | Enters target role, experience, education, skills, projects | Saves progress and asks relevant follow-ups | Guidance |
| Confirm facts | Reviews collected information | Highlights missing or uncertain details | Accuracy |
| Generate | Requests a first draft | Produces structured resume content | Momentum |
| Design | Chooses a template | Applies template to the draft | Professional presentation |
| Refine | Edits content and uses AI suggestions | Shows alternatives without overwriting original text | Control |
| Review | Previews the resume | Shows page layout and resume checks | Confidence |
| Export | Downloads PDF | Generates and validates the file | Completion |
| Return | Opens dashboard later | Shows saved resume and last edited date | Continuity |

**Journey success:** A user reaches a saved, downloadable resume and understands how to update it later.

## 5.2 Journey B — User starts with a template

1. User signs in.
2. User selects **Create Resume**.
3. User chooses **Start with a Template**.
4. User filters and previews available templates.
5. User selects a template.
6. User enters contact details and resume sections.
7. User uses AI assistance where helpful.
8. User reviews the live preview.
9. User saves and exports the resume.

## 5.3 Journey C — User uploads and improves an existing resume (Phase 2)

1. User selects **Upload Existing Resume**.
2. User uploads a supported PDF or DOCX.
3. Profyle extracts text and identifies likely resume sections.
4. User reviews extracted fields and corrects uncertain information.
5. Profyle creates an editable version.
6. User requests resume feedback or targeted rewriting.
7. User accepts or rejects individual suggestions.
8. User selects a template, previews, saves, and exports.

## 5.4 Journey D — Returning user updates a resume

1. User signs in.
2. Dashboard displays recent resumes.
3. User opens a resume.
4. User edits content or changes the template.
5. Profyle autosaves and displays save status.
6. User previews and exports the latest version.

---

# 6. User Flows

## 6.1 Primary flow — AI-assisted resume creation

```mermaid
flowchart TD
    A[Marketing website] --> B[Get Started]
    B --> C{Authenticated?}
    C -- No --> D[Sign up / Log in]
    C -- Yes --> E[Dashboard]
    D --> E
    E --> F[Create Resume]
    F --> G{Choose creation method}
    G --> H[Build with AI]
    H --> I[Guided questions]
    I --> J[Review collected information]
    J --> K{Information accurate?}
    K -- No --> I
    K -- Yes --> L[Generate resume draft]
    L --> M[Choose template]
    M --> N[Resume editor]
    N --> O[Edit content / use AI]
    O --> P[Live preview and checks]
    P --> Q{Ready to export?}
    Q -- No --> N
    Q -- Yes --> R[Generate PDF]
    R --> S[Download and return to dashboard]
```

## 6.2 Alternative flow — Template-first creation

```mermaid
flowchart TD
    A[Dashboard] --> B[Create Resume]
    B --> C[Start with a Template]
    C --> D[Browse and preview templates]
    D --> E[Select template]
    E --> F[Enter resume information]
    F --> G[Editor with live preview]
    G --> H[Optional AI assistance]
    H --> G
    G --> I[Save]
    I --> J[Preview PDF]
    J --> K[Download]
```

## 6.3 Returning user flow

```mermaid
flowchart TD
    A[Log in] --> B[Dashboard]
    B --> C[Recent resumes / My Resumes]
    C --> D[Open resume]
    D --> E[Edit content or design]
    E --> F[Autosave]
    F --> G[Preview]
    G --> H[Download PDF]
    H --> B
```

## 6.4 Upload-and-improve flow (Phase 2)

```mermaid
flowchart TD
    A[Create Resume] --> B[Upload Existing Resume]
    B --> C[Upload PDF or DOCX]
    C --> D[Extract text and map sections]
    D --> E[Review extracted information]
    E --> F{Content correct?}
    F -- No --> E
    F -- Yes --> G[Create editable resume]
    G --> H[Analyze / improve]
    H --> I[Review suggestions]
    I --> J[Accept, edit, or reject]
    J --> K[Preview and export]
```

---

# 7. Product Scope and Functional Requirements

## 7.1 Authentication and onboarding

- Email-based sign-up and login.
- Password reset.
- Optional OAuth sign-in if supported by the chosen auth provider.
- Basic profile setup.
- Clear privacy notice explaining how resume content and AI processing work.
- Preserve onboarding progress if the user leaves and returns.

## 7.2 Resume creation entry points

The dashboard and create-resume page should present three methods, with the MVP emphasizing AI and template creation:

**Build with AI**
- Guided, structured intake rather than an unrestricted chat-only experience.
- Collect target role, contact details, work history, education, skills, projects, and optional sections.
- Ask follow-up questions when a response is vague or incomplete.
- Allow users to skip optional fields.
- Require a review/confirmation step before generation.

**Start with a Template**
- Browse a focused template library.
- Preview template before selecting.
- Enter information manually.
- Use AI assistance inside the editor.

**Upload Existing Resume — Phase 2**
- Accept PDF and DOCX initially.
- Show parsing progress.
- Present extracted content for user verification.
- Never silently discard uncertain information.

## 7.3 Resume editor

**Recommended desktop structure**
- **Left panel:** Resume sections and content fields.
- **Centre:** Live resume preview.
- **Right panel:** Template and supported design controls.
- **Top toolbar:** Resume title, save state, undo/redo, AI assistant, preview, and download.

**Mobile structure**
- Use a single-column editing experience.
- Present content, preview, and design as clear tabs or drawers.
- Keep primary save and export actions accessible.
- Do not compress the desktop three-panel layout onto a phone.

**Supported sections**
- Contact information.
- Professional headline / target role.
- Professional summary.
- Work experience.
- Education.
- Skills.
- Projects.
- Certifications and licences.
- Languages.
- Awards and achievements.
- Volunteer experience.
- Publications / presentations.
- Custom sections.

**Editing capabilities**
- Add, edit, remove, and reorder sections.
- Add multiple entries to repeatable sections.
- Reorder experience and education entries.
- Change template without losing content.
- Adjust supported typography, accent colour, spacing, and layout options.
- Undo and redo.
- Duplicate, rename, and delete a resume.
- Preview multi-page documents and page breaks.

The editor should remain a document editor, not a freeform design canvas. Limit design controls to options that preserve consistency and export quality.

## 7.4 Contextual AI writing assistant

AI should be available at the point of need, such as beside a summary field or selected experience bullet.

**MVP capabilities**
- Draft a professional summary from confirmed user information.
- Rewrite for clarity and concision.
- Improve grammar and spelling.
- Turn rough notes into readable bullet points.
- Suggest stronger action verbs.
- Offer concise, detailed, or more confident alternatives.
- Ask follow-up questions to uncover missing context.
- Suggest relevant skills based on the user's supplied information.

**AI interaction rules**
- Preserve the original content until the user approves a replacement.
- Show suggestions as reviewable changes.
- Allow accept, reject, edit, and regenerate.
- Label AI-generated suggestions.
- Explain when information is missing.
- Never invent dates, employers, qualifications, metrics, achievements, or skills.
- Require user confirmation before adding inferred skills or claims.
- Provide loading, error, retry, and rate-limit states.

## 7.5 Resume analysis and ATS guidance (Phase 2)

Potential checks:
- Missing contact information or common sections.
- Inconsistent dates and formatting.
- Spelling and grammar issues.
- Unclear or overly long bullet points.
- Potentially difficult-to-parse layout structures.
- Missing relevant terms from a supplied job description.

Every finding should explain what was detected and how the user can improve it. Avoid unsupported claims that a resume will pass every ATS. If a score is introduced, explain its methodology and limitations.

## 7.6 Job-description matching (Phase 2)

- Allow users to paste a job description.
- Identify key responsibilities, requirements, and relevant terms.
- Compare them with evidence already present in the selected resume.
- Highlight relevant experience and possible gaps.
- Suggest targeted edits grounded in existing facts.
- Let the user accept, edit, or reject each suggestion.
- Never recommend claiming a skill or qualification the user does not have.

## 7.7 Template library

Initial categories:
- Professional.
- Minimal.
- Modern.
- Creative.
- Executive.
- Academic.
- Entry-level.

Launch with a small, well-tested set rather than a large library of inconsistent templates. Each template should have:
- Name and thumbnail.
- Category and short description.
- Full-page preview.
- Page-size support.
- Free / Pro availability, if applicable.
- Document-structure and readability notes based on actual export testing.

## 7.8 Dashboard and resume management

Dashboard elements:
- Welcome message.
- Primary **Create Resume** CTA.
- Recent resumes.
- Resume count.
- Template discovery.
- Account and plan access.

Resume card details:
- Resume title.
- Template thumbnail.
- Last modified date.
- Save/sync state when relevant.
- Edit, duplicate, download, and delete actions.

## 7.9 Save, preview, and export

**MVP**
- Autosave with visible save state.
- Manual save fallback if needed.
- PDF preview and export.
- A4 and US Letter page sizes.
- Sensible default filename with rename option.
- Clean page breaks and multi-page support.
- Export validation for clipping, overflow, missing text, and font loading.

**Phase 2**
- DOCX export.
- Resume version history.
- Additional export options if validated by users.

---

# 8. Information Architecture

## 8.1 Public marketing website

| Page | Purpose | Key content / actions |
|---|---|---|
| Home | Explain value and convert visitors | Hero, benefits, product preview, CTA |
| Features | Explain product capabilities | AI writing, editor, templates, export |
| Templates | Show template quality | Template gallery and previews |
| Pricing | Explain free and paid plans | Plan comparison and upgrade CTA |
| Sign up | Create account | Registration |
| Login | Return to product | Authentication |
| Help / FAQ | Reduce uncertainty | Product, privacy, billing questions |

## 8.2 Authenticated application

| Page / area | Purpose |
|---|---|
| Onboarding | Collect initial context and explain workflows |
| Dashboard | Resume overview and shortcuts |
| Create Resume | Choose AI or template flow; upload later |
| AI Intake | Gather user-confirmed career information |
| Template Library | Browse and select templates |
| Resume Editor | Edit content and design with live preview |
| My Resumes | Search and manage saved resumes |
| Resume Analysis | Review feedback (Phase 2) |
| Job Match | Compare resume to job description (Phase 2) |
| Account Settings | Profile, security, preferences, privacy |
| Subscription | Plan and billing management |

## 8.3 Suggested navigation

**Primary app navigation:** Overview, My Resumes, Templates, AI Assistant (optional dedicated destination), Settings.

The most prominent action should remain **Create Resume**. Do not make AI Assistant a competing primary workflow if the assistant is already embedded contextually in the editor.

---

# 9. Brand Identity and Visual Direction

## 9.1 Brand positioning

Profyle is a modern, intelligent, approachable career tool. It should feel like a polished productivity SaaS product with useful AI capabilities—not a generic futuristic AI product or a traditional HR portal.

**Brand personality**
- Intelligent.
- Confident.
- Minimal.
- Approachable.
- Professional.
- Encouraging, not overly playful.

**Creative direction:** **Minimal Intelligence** — combine the clarity and restraint of modern productivity software with subtle, purposeful AI cues.

## 9.2 Logo system

The logo direction combines a custom **P + Spark logomark** with a clean lowercase **profyle** wordmark.

### Logomark concept
- A geometric, recognizable capital **P** forms the core silhouette.
- A small four-point sparkle is integrated into the upper-right area of the P, suggesting clarity, improvement, and the moment an idea becomes more polished.
- The sparkle should feel structurally connected to the letterform—not like a decorative star placed beside a generic P.
- The mark must remain legible at small sizes and work as a standalone app icon.

### Wordmark concept
- Lowercase spelling: **profyle**.
- Clean, modern sans-serif construction.
- Medium or semibold weight; avoid overly heavy or playful typography.
- Slightly considered spacing and optical kerning.
- The wordmark should feel calm, confident, and highly legible.
- Recommended type explorations: Satoshi, Geist, General Sans, or Plus Jakarta Sans. Confirm licensing and final font choice before production.

### Logo lockups
1. **Primary horizontal lockup:** P + Spark icon on the left, `profyle` wordmark on the right.
2. **Stacked lockup:** Icon above wordmark for square or narrow placements.
3. **Icon-only:** Logomark for favicon, app icon, avatar, and compact navigation.
4. **Monochrome:** Single-colour black, white, and violet variants.
5. **Reversed:** White logo for dark backgrounds.

### Logo usage guidance
- Use the primary violet mark with a charcoal wordmark on light backgrounds.
- Use a white wordmark and white or approved violet mark on dark backgrounds.
- Maintain clear space around the logo equal to at least the width of the sparkle.
- Do not stretch, rotate, outline, add effects, or separate the sparkle from the P.
- Avoid placing the full-colour logo on visually busy backgrounds.
- At very small sizes, simplify the sparkle only if necessary to preserve legibility.

### Proposed brand palette

| Role | Colour | Hex |
|---|---|---|
| Primary brand | Electric Violet | `#7655F6` |
| Deep brand | Deep Violet | `#5935D5` |
| Soft brand surface | Soft Violet | `#F0ECFF` |
| AI accent | AI Blue | `#6B8CFF` |
| Main background | White | `#FFFFFF` |
| App surface | Soft Gray | `#F7F7FA` |
| Main text | Charcoal | `#18181B` |
| Muted text | Muted Gray | `#858593` |
| Border | Light Border | `#E8E8EF` |
| Success | Green | `#16845B` |

Use violet selectively for primary actions, selected states, and AI-related moments. The interface should remain predominantly neutral.

### Typography
- **Product UI:** Geist or Satoshi.
- **Alternative UI family:** Plus Jakarta Sans or General Sans.
- **Metadata / technical labels:** Geist Mono, used sparingly.
- **Marketing editorial accent:** Optional Instrument Serif for selected display moments only; not for core application UI.

### UI principles
- Generous whitespace and clear hierarchy.
- Neutral backgrounds and subtle borders.
- Soft surfaces and restrained corner radii.
- Strong text contrast and readable type sizes.
- Minimal iconography.
- Subtle, purposeful transitions.
- No unnecessary gradients, glows, or decorative AI visuals.
- Clear empty, loading, success, error, and save states.

## 9.3 Key product screens

**Marketing homepage**
- Clear value proposition and primary CTA.
- Product preview showing the editor and finished resume.
- Explain how AI helps without implying automatic or guaranteed outcomes.
- Showcase templates and a concise workflow.

**Dashboard**
- Simple sidebar navigation.
- Prominent Create Resume action.
- Recent resume cards.
- Optional compact onboarding/progress prompt for new users.

**Resume editor**
- Left: section list and structured fields.
- Centre: live resume page preview.
- Right: template and design controls.
- Top: title, save state, undo/redo, AI, preview, export.

---

# 10. Recommended Technology Stack

The stack below prioritizes a fast MVP, a maintainable codebase, structured resume data, and reliable document rendering. It is a recommendation, not a requirement to use every tool.

| Layer | Recommended technology | Reason / implementation note |
|---|---|---|
| Web framework | Next.js (App Router) | Full-stack React framework, routing, server rendering and server endpoints |
| Language | TypeScript | Type safety across UI, data and AI output |
| UI styling | Tailwind CSS | Fast, consistent design-system implementation |
| Component primitives | shadcn/ui + Radix UI | Accessible, composable UI components |
| Icons | Lucide | Consistent interface iconography |
| Forms | React Hook Form + Zod | Structured forms and validation |
| Client/server data | TanStack Query where needed | Caching and mutation state for server data |
| Database | PostgreSQL via Supabase | Relational data for users, resumes, templates and subscriptions |
| Authentication | Supabase Auth | Managed authentication and session handling |
| File storage | Supabase Storage | Private storage for uploaded source resumes and generated files |
| Authorization | Supabase Row Level Security | Enforce ownership at the database layer |
| AI | OpenAI API via server-side routes | Structured generation and contextual writing assistance |
| AI output validation | Zod schemas | Validate generated structured resume data before use |
| Document editor | React-based structured form editor | Resume content remains structured rather than freeform canvas data |
| Drag and drop | dnd-kit | Reorder sections and repeatable entries |
| PDF generation | Playwright / Chromium HTML-to-PDF | Render the same HTML/CSS template used in the preview |
| Email | Resend or Supabase-supported email provider | Transactional account and product emails; validate deliverability |
| Hosting | Vercel | Natural fit for Next.js deployment |
| Analytics | PostHog | Activation and product funnel measurement |
| Error monitoring | Sentry | Capture client and server errors |
| Payments | Stripe or a locally suitable provider such as Paystack | Select after confirming target markets, settlement, currencies and subscription needs |

### 10.1 Architecture recommendation

**Keep resume content separate from presentation.** Store each resume as structured JSON/relational data. Templates should render that data, rather than storing a separate hard-coded document for each design.

Recommended high-level architecture:

```text
Browser / Next.js UI
        |
        |-- Authentication and session
        |-- Dashboard and resume editor
        |-- Live HTML/CSS resume preview
        |
Next.js server actions / route handlers
        |
        |-- Authorization and validation
        |-- AI orchestration (server-side only)
        |-- PDF generation service
        |-- Upload parsing (Phase 2)
        |
Supabase
        |-- PostgreSQL
        |-- Auth
        |-- Private Storage
        |
External services
        |-- OpenAI API
        |-- Vercel hosting
        |-- Analytics / error monitoring
        |-- Payment provider (when monetization launches)
```

### 10.2 Important technical decisions

- Never expose AI API keys in client-side code.
- Validate every AI response against a schema before saving.
- Keep a canonical structured resume model independent of templates.
- Use a shared renderer for the editor preview and PDF output where possible.
- Load and embed fonts reliably before generating PDFs.
- Test A4 and US Letter, long resumes, page breaks, and text overflow.
- Use private storage buckets and signed URLs for private files.
- Enforce user ownership in server logic and database policies.
- Autosave with debouncing, optimistic UI where appropriate, and recovery for failed saves.
- Add rate limits and usage tracking for AI endpoints.
- Keep AI prompts and model configuration versioned.
- Avoid logging full resume text or personally identifying content unnecessarily.

### 10.3 Suggested resume data model

**User**
- id
- name
- email
- avatar_url (optional)
- created_at
- preferences

**Resume**
- id
- user_id
- title
- target_role
- template_id
- content_json
- page_size
- status
- created_at
- updated_at

**Template**
- id
- name
- category
- preview_url
- layout_config
- is_active
- plan_tier
- readability_notes

**ResumeVersion** (can be deferred)
- id
- resume_id
- version_number
- content_snapshot
- created_at

**AIUsage**
- id
- user_id
- resume_id (optional)
- action_type
- model
- token_usage / cost metadata
- created_at

**Subscription** (when billing launches)
- id
- user_id
- provider
- provider_customer_id
- plan
- status
- current_period_end

---

# 11. Non-Functional Requirements

## Performance
- Core application pages should feel fast under normal network conditions.
- Typing and preview updates should remain responsive.
- AI, parsing, and export operations must show progress and status.
- Long-running work should not block unrelated editing.

## Security and privacy
- Use HTTPS and secure session handling.
- Enforce user-level access control for every resume and file.
- Store secrets server-side.
- Use private storage for resume files.
- Explain AI processing and document retention clearly.
- Allow users to delete resumes and request account deletion.
- Define retention periods for source uploads and generated files.
- Minimize sensitive data in logs and analytics.

## Reliability
- Autosave should protect against ordinary accidental loss.
- Failed saves must be visible and recoverable.
- Generation and export operations should support retry.
- Validate PDFs before offering downloads.

## Accessibility
- Keyboard access for all essential workflows.
- Visible focus states.
- Form labels and understandable validation.
- Adequate contrast.
- Status must not be communicated by colour alone.
- Follow WCAG 2.2 AA as the target standard.

## Compatibility
- Support current versions of major desktop browsers.
- Support common mobile browsers for core workflows.
- Test PDF output in common PDF readers.

---

# 12. Monetization Strategy

A freemium model is a hypothesis to validate, not a fixed launch decision.

| Plan | Proposed capabilities |
|---|---|
| Free | Selected templates, core editor, limited saved resumes, PDF export, limited AI actions |
| Pro | Full template library, higher AI allowance, resume analysis, job-description matching, more resume versions, DOCX export when available, advanced customization |

Pricing should be tested against the target audience, local purchasing power, payment-provider fees, and AI operating costs. Do not lock prices before user research and cost modelling.

Potential upgrade moments:
- User reaches the free AI allowance.
- User selects a Pro template.
- User requests advanced job-description analysis.
- User needs additional resume versions or DOCX export.

Do not obstruct the core ability to create and download a basic resume with misleading paywalls.

---

# 13. MVP Scope and Release Roadmap

## Phase 0 — Product and technical foundation
- Confirm target market and launch geography.
- Validate personas and onboarding assumptions with interviews.
- Finalize brand identity and core design system.
- Define canonical resume schema.
- Build authentication, database, and storage foundation.
- Create initial template rendering prototype and test PDF output early.

## Phase 1 — Core MVP
- Marketing website and authentication.
- Dashboard and resume management.
- Guided AI resume creation.
- Manual/template-based resume creation.
- Initial set of high-quality templates.
- Structured resume editor.
- Live preview.
- Contextual AI writing assistant.
- Autosave and recovery.
- PDF export (A4 and US Letter).
- Essential analytics and error monitoring.

## Phase 2 — Resume improvement
- PDF and DOCX upload and parsing.
- Resume analysis and practical ATS guidance.
- Job-description matching.
- DOCX export.
- Resume version history.
- Expanded template library.

## Phase 3 — Career toolkit
Potential extensions, subject to demand:
- Cover letter builder.
- LinkedIn profile improvement.
- Job application tracker.
- Portfolio or professional profile page.
- Interview preparation.
- Career planning tools.

---

# 14. Success Metrics

**North-star MVP metric:** Percentage of new users who create and successfully download their first resume.

| Metric area | Measures |
|---|---|
| Acquisition | Landing-page-to-sign-up conversion |
| Activation | Percentage of new users who start a resume |
| Completion | Percentage of users who save a complete first resume |
| Time to value | Time from sign-up to first saved resume |
| Export | Successful PDF export rate |
| AI usefulness | Suggestion acceptance, edit, and rejection rates |
| Retention | Returning users who update or create another resume |
| Quality | Export failures, formatting defects, support issues |
| Business | Free-to-paid conversion, paid retention, AI cost per active user |

Track meaningful events such as `sign_up_completed`, `resume_creation_started`, `creation_method_selected`, `ai_draft_generated`, `template_selected`, `resume_saved`, `pdf_export_started`, and `pdf_export_completed`. Do not send resume text or sensitive personal details to analytics.

---

# 15. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| AI fabricates experience or achievements | Ground output in user-provided facts; validate and require user approval |
| AI copy sounds generic | Collect target-role context; ask useful follow-up questions; offer editable alternatives |
| Resume parsing loses information | Show extracted fields for review and flag uncertainty |
| PDF differs from editor preview | Use shared HTML/CSS rendering; test fonts, page sizes and long documents |
| ATS guidance is misleading | Explain checks and limitations; never guarantee success |
| Users lose work | Autosave, visible status, retry and recovery |
| AI costs grow quickly | Usage limits, cost monitoring, caching where appropriate, model evaluation |
| Sensitive data is exposed | RLS, private storage, signed URLs, data minimization and deletion controls |
| Too many features delay launch | Protect the core create-edit-save-export workflow; defer Phase 2 features |

---

# 16. Open Decisions Before Development

1. **Launch geography:** Global from day one or a focused initial market?
2. **Initial audience emphasis:** General job seekers or a narrower segment for early validation?
3. **Onboarding style:** Guided multi-step form with optional conversational follow-ups (recommended) or chat-first?
4. **Template launch set:** Which 4–6 templates are essential for the first release?
5. **Free limits:** Number of saved resumes and AI actions.
6. **Upload constraints:** File types, maximum size, and page count for Phase 2.
7. **Data retention:** Retention period for deleted resumes and uploaded source documents.
8. **Payments:** Which provider supports the confirmed launch countries, currencies, and subscription model?
9. **AI model policy:** Which model is best after evaluating quality, latency, privacy terms, and cost?
10. **Brand finalization:** Confirm final typeface, exact logo geometry, and final logo files before public launch.

---

# 17. MVP Definition of Done

The MVP is ready for release when:
- Users can register, log in, and access private accounts.
- Users can create resumes through AI-guided or template-first workflows.
- AI drafts are grounded in user-confirmed information.
- Users can edit, add, remove, and reorder resume sections.
- AI suggestions can be reviewed before application.
- The live preview reflects content and supported design changes.
- Users can change templates without losing content.
- Autosave and recovery work reliably.
- PDF exports are readable, correctly formatted, and support A4 and US Letter.
- User data is protected by server-side authorization and database policies.
- Essential loading, empty, success, and error states are implemented.
- Core workflows work on supported desktop and mobile browsers.
- No product copy promises guaranteed ATS success or fabricated outcomes.

---

# 18. Product Summary

Profyle helps people turn their real experience into a clear, compelling, professional resume.

The MVP should do four things exceptionally well:

1. **Create:** Guide users through building a resume with AI or a template.
2. **Improve:** Help users express their real experience more effectively.
3. **Customize:** Provide a simple editor, live preview, and thoughtful templates.
4. **Export:** Deliver a polished PDF users can confidently use.

Start with a focused resume product. Expand into a broader career toolkit only after real usage demonstrates what users need next.
