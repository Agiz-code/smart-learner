# Agent Build Prompt: Voice Learning Companion (Vapi + Clerk + OpenAI + Supabase)

## How to Execute This Prompt (Agentic Instructions)

1. **Build in the phased order below.** Each phase has a checkpoint — verify before proceeding.
2. **The onboarding intake is a hard gate, not a soft suggestion.** A user must not reach a learning or interview-practice session without the companion first capturing name, age, and topic/interview field.
3. **Age is sensitive data — treat it as a guardrail input, not just a personalization field** (see Guardrails).
4. **Checkpoint after each phase**: what was built, what was tested, what's stubbed, any pending decision.
5. **Ask before scope expansion.**

---

## Project Brief

A voice-first learning companion web app. A user signs in via Clerk, has a short onboarding conversation with the companion (name, age, topic to learn or field to interview for), then enters one of two modes:

- **Learn Anything mode**: conversational voice tutor on a topic of the user's choosing
- **Interview Practice mode**: mock voice interview tailored to the user's field, with structured feedback afterward

Vapi orchestrates the voice layer; an OpenAI model drives the conversational intelligence behind both modes; Supabase is the backend (database, storage, and auth integration point with Clerk).

---

## Core Pipeline

### 1. Auth — Clerk only
Use Clerk directly (with Google enabled as one of its sign-in methods, if needed). No separate bare-Google/NextAuth path.

### 2. Voice orchestration — Vapi
Vapi handles STT/TTS/turn-taking. Separate assistant configurations (or dynamically adjusted system prompts) for onboarding, Learn Anything, and Interview Practice.

### 3. Conversational intelligence — OpenAI (cost-optimized)
**Recommended model: GPT-5 Mini** — the clear cost-optimized choice in OpenAI's current lineup, priced well below the flagship tier while still supporting tool calling, structured output/JSON mode, and a large context window, which matters here since onboarding needs reliable structured data extraction (name/age/topic as clean fields, not just freeform transcript text).

A few things worth confirming as you build:
- Confirm current GPT-5 Mini input/output pricing directly against OpenAI's pricing page before finalizing cost projections
- Structured output/JSON mode support is what makes the onboarding data-extraction step reliable — confirm this is enabled in whichever exact model variant is used
- If conversational quality during testing feels noticeably weaker than needed (especially for the Interview Practice feedback step, which benefits from stronger reasoning), keep the option open to route just that one feature to a stronger/pricier model while keeping onboarding and Learn Anything on the cheaper model — this hybrid approach keeps average cost-per-session low without sacrificing quality on the step that matters most

Architect this behind a single `CompanionProvider` interface (or separate `OnboardingAgent`/`TutorAgent`/`InterviewAgent` modules sharing a common LLM client) so the model is swappable per-agent, not just globally.

### 4. Backend — Supabase
Supabase is Postgres under the hood (so the relational schema carries over directly), plus it adds:
- **Auth integration with Clerk**: Supabase supports third-party JWT auth, so Clerk-issued session tokens can be used to authenticate Supabase requests and enforce Row Level Security (RLS) policies per user — confirm this integration path against Supabase's current docs when building Phase 1, as exact setup steps can change
- **Storage**: built-in object storage, useful for session transcripts/audio if raw audio is stored, not just text transcripts
- **Realtime**: Supabase's realtime subscriptions could be used later for live session status updates, though this isn't required for v1's core flow

Use Supabase's client libraries directly rather than Prisma/Drizzle on top of it — that's the more idiomatic Supabase setup and avoids running two ORMs' worth of abstraction over the same database.

---

## Feature Set

### Onboarding Flow (gate before all other features)
- Voice conversation via Vapi, OpenAI-driven, extracting: name, age, topic of interest and/or target field
- Structured data extraction via JSON mode — clean profile object saved to Supabase, not just a transcript to re-parse later
- Route to mode-selection screen once complete
- Returning users skip onboarding, using their saved Supabase profile

### Learn Anything Mode
- User states/confirms a topic (defaulting to onboarding data, editable)
- Live voice tutoring session via Vapi + OpenAI
- Session transcript saved to Supabase

### Interview Practice Mode
- User confirms target field/role (defaulting to onboarding data, editable)
- Vapi + OpenAI conducts a mock interview with realistic follow-ups
- Structured, constructive feedback at session end (strengths + specific areas to improve)
- Session transcript + feedback saved to Supabase

### User Dashboard
- Editable profile (name, age, topic/field)
- Session history with transcripts and feedback, queried from Supabase

---

## Tech Stack

- **Frontend**: Next.js (App Router) + React, TypeScript, Tailwind CSS
- **Voice**: Vapi Web SDK
- **Auth**: Clerk
- **LLM**: OpenAI API (GPT-5 Mini default, swappable per-agent via `CompanionProvider`)
- **Backend/DB**: Supabase (Postgres + Auth integration + Storage), accessed via Supabase client libraries
- **Backend orchestration**: Next.js API routes/Route Handlers for Vapi webhook handling and OpenAI calls

---

## Required Architecture

1. `/app/` — onboarding, mode selection, learn session, interview session, dashboard
2. `/lib/vapi/` — Vapi client setup, assistant configs, webhook handlers
3. `/lib/agents/onboarding.ts` — onboarding conversation logic, structured extraction (OpenAI JSON mode)
4. `/lib/agents/tutor.ts` — Learn Anything mode logic
5. `/lib/agents/interviewer.ts` — Interview Practice logic + feedback generation
6. `/lib/auth/` — Clerk configuration + Clerk-to-Supabase JWT integration for RLS
7. `/lib/supabase/` — Supabase client setup, schema (users, profiles, sessions, transcripts, feedback), RLS policies
8. `/tests/` — unit tests prioritizing onboarding data-extraction and hard-gate routing

---

## Phased Build Plan

### Phase 1 — Foundation
- Next.js scaffold, Clerk auth, Supabase project setup with Clerk JWT integration and RLS policies
- Schema: users, profiles, sessions, transcripts, feedback
- **Checkpoint**: confirm the Clerk↔Supabase auth integration is actually enforcing per-user data access before writing any feature logic on top of it — this is a security-critical foundation, verify it directly rather than assuming it works

### Phase 2 — Onboarding Flow
- Vapi onboarding assistant + OpenAI-driven structured extraction
- Hard-gate routing enforced
- **Checkpoint**: test structured extraction against varied conversational inputs (over-sharer, terse user, out-of-order info) — and specifically verify OpenAI's JSON mode output is reliably clean, since this is the step most likely to need a system-prompt iteration or two

### Phase 3 — Learn Anything Mode
- Vapi tutor assistant + `tutor.ts`
- Session transcript storage in Supabase
- **Checkpoint**: run a real end-to-end voice session, and log actual token usage/cost per session to validate the GPT-5 Mini cost assumption

### Phase 4 — Interview Practice Mode
- Vapi interviewer assistant + `interviewer.ts`
- Structured feedback generation
- **Checkpoint**: evaluate feedback quality specifically — if GPT-5 Mini's output feels shallow here, this is the moment to decide whether to route just this feature to a stronger model per the hybrid approach noted above

### Phase 5 — Dashboard & Profile
- Editable profile, session history from Supabase

### Phase 6 — Polish & Hardening
- Vapi session drop/reconnect handling
- Rate limiting / session length caps (both Vapi minutes and OpenAI tokens cost money per session)

---

## Priority Test Coverage

- Onboarding structured-data extraction (OpenAI JSON mode) — varied input patterns
- Hard-gate routing — no path reaches sessions without complete onboarding data
- Supabase RLS policies — a user cannot query or modify another user's profile/sessions/transcripts, verified with actual test requests, not just assumed from policy definitions
- Session persistence — a dropped Vapi connection mid-session shouldn't lose or corrupt saved data

---

## Guardrails

- If a user indicates they are a minor during onboarding, avoid any romantic/companion-style intimacy framing at any point in the product — this should read as a tutor/coach for all users, and especially so here
- Do not store more personal data than the stated fields require — name, age, topic/field
- Interview feedback must include specific, actionable critique alongside strengths, not just encouragement
- Rate-limit session length/frequency per user — Vapi minutes and OpenAI tokens both cost real money per session
- Verify Supabase RLS is actually enforced, not just configured — a misconfigured policy here means one user's data leaking to another, which is a serious failure mode for a product storing personal profiles and session transcripts
- Do not build an onboarding skip path unless explicitly requested

---

## Deliverables

- Working repo matching the architecture above
- Passing tests per Priority Test Coverage, including verified RLS enforcement
- A functioning end-to-end demo: sign-in → onboarding → mode selection → live voice session in each mode
- README covering: architecture, the Clerk↔Supabase auth integration setup, the OpenAI model choice and cost assumptions (with actual measured cost-per-session from Phase 3/4 testing), and the age-handling/data-minimization guardrails above
