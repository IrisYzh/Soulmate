# Soulmate AI — Architecture Document

**Developer:** Iris Yang  
**Client:** Lewis Liu  
**Date:** April 6, 2026

---

## 1. System Overview

Soulmate AI is a three-layer web application: a Next.js frontend, Supabase as the backend-as-a-service layer (Postgres + Storage + Auth), and OpenAI GPT-4o as the AI inference engine. The user journey moves through four discrete stages: photo upload → AI profile generation → browse → group match + scene recommendation.

```
User Browser (Next.js)
        │
        ├──► Supabase Storage      (photo uploads)
        ├──► Supabase Postgres     (users, groups tables)
        ├──► Supabase Auth         (session management)
        └──► Next.js API Routes
                  │
                  └──► OpenAI GPT-4o API   (vision + text generation)
```

---

## 2. Tech Stack Justification

| Layer | Choice | Justification |
|---|---|---|
| Frontend | Next.js (App Router) | Server components reduce client JS bundle; API routes keep the OpenAI key server-side only; Vercel deployment is zero-config |
| Database | Supabase Postgres | Row-level security fits multi-user data isolation; built-in Storage for photo hosting; real-time subscriptions available for future chat feature |
| Auth | Supabase Auth | Email magic-link or OAuth with zero boilerplate; session tokens work natively with RLS policies |
| AI | OpenAI GPT-4o | Accepts image + text in a single request; best-in-class vision quality for face and space photo interpretation; well-documented for structured JSON output |
| Hosting | Vercel | Git-based automated deploys; environment variable management; edge network for fast photo upload pre-signed URL generation |

---

## 3. Data Model

### Table: `users`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, default `gen_random_uuid()` |
| `auth_id` | `uuid` | Foreign key → `auth.users.id` |
| `face_photo_url` | `text` | Supabase Storage public URL |
| `space_photo_url` | `text` | Supabase Storage public URL |
| `ai_profile` | `text` | GPT-4o generated natural language description |
| `lifestyle_tags` | `text[]` | e.g. `{artistic, minimalist}` |
| `is_confirmed` | `boolean` | True only after user confirms generated profile |
| `created_at` | `timestamptz` | Default `now()` |

**RLS Policy:** Users can read their own row and any row where `is_confirmed = true` (for the browse view).

---

### Table: `groups`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `member_ids` | `uuid[]` | Array of `users.id` values |
| `shared_tags` | `text[]` | Tags used to form this group |
| `suggested_scene` | `text` | Short name, e.g. "Fuel Coffee" |
| `scene_description` | `text` | One-sentence description of the scene |
| `created_at` | `timestamptz` | Default `now()` |

---

### Supabase Storage Buckets

| Bucket | Access | Purpose |
|---|---|---|
| `face-photos` | Private (pre-signed URLs) | User face uploads |
| `space-photos` | Private (pre-signed URLs) | Living space uploads |

Photos are served to GPT-4o via short-lived pre-signed URLs generated server-side. They are never exposed directly to the client after upload confirmation.

---

## 4. Application Routes

```
app/
├── page.tsx                  # Landing / onboarding entry
├── upload/
│   └── page.tsx              # Two-photo upload flow
├── profile/
│   └── page.tsx              # AI-generated profile confirmation view
├── browse/
│   └── page.tsx              # Browse other users' profile cards
├── group/
│   └── page.tsx              # Group match + scene recommendation view
└── api/
    ├── generate-profile/
    │   └── route.ts          # POST: calls GPT-4o, returns profile + tags
    └── confirm-profile/
        └── route.ts          # POST: saves confirmed profile to Supabase
```

---

## 5. AI Profile Generation Flow

```
Client (upload page)
    │
    │  1. Upload face + space photos to Supabase Storage
    │     (client → Supabase Storage directly via pre-signed PUT URL)
    │
    ▼
Next.js API Route  /api/generate-profile
    │
    │  2. Retrieve pre-signed GET URLs for both photos
    │  3. Send structured prompt to GPT-4o:
    │     - System: "You are a lifestyle analyst. Return only JSON."
    │     - User: [face image] [space image]
    │       "Analyze these two photos and return:
    │        { profile: string, tags: string[] }
    │        Profile: 2–3 sentences, warm and observational tone.
    │        Tags: 1–2 from [artistic, minimalist, outdoorsy, cozy,
    │              social, intellectual, adventurous, homebody]"
    │
    ▼
GPT-4o Response  → parsed JSON { profile, tags }
    │
    │  4. Return to client for user confirmation display
    │     (NOT yet saved to database)
    │
    ▼
User confirms → POST /api/confirm-profile
    │
    │  5. Write user row to Supabase Postgres
    │     { face_photo_url, space_photo_url, ai_profile, lifestyle_tags,
    │       is_confirmed: true }
```

**GPT-4o prompt engineering notes:**
- Ask for JSON-only output to avoid markdown fences in the response.
- Include a fallback: if the photo is unclear, return a generic tag rather than failing.
- Set `max_tokens: 300` to keep responses fast and cost-controlled.
- Use `temperature: 0.7` for natural, slightly varied output across users.

---

## 6. Group Matching Logic (Demo Scope)

For Demo Day, matching is rule-based using preset logic. No ML is required.

```
matchGroup(newUser):
  1. Load all confirmed users from Supabase
  2. Find users sharing ≥ 1 lifestyle tag with newUser
  3. If matching pool has ≥ 3 users → form a group of 4–6
  4. Apply scene mapping:
       artistic        → "Henry Art Gallery, UW"
       minimalist      → "Victrola Coffee Roasters"
       outdoorsy       → "Tiger Mountain Trail, Issaquah"
       cozy            → "Ada's Technical Books & Café"
       social          → "Optimism Brewing Co."
       intellectual    → "Elliott Bay Book Company"
       adventurous     → "REI Flagship, Seattle"
       homebody        → "Volunteer Park Conservatory"
  5. Insert row into groups table
  6. Return group to client
```

For the demo, 5–6 pre-seeded accounts cover all 8 tag categories so a new user always lands in a non-empty group.

---

## 7. Environment Variables

```bash
# .env.local (never committed)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=       # server-side only — never exposed to client
OPENAI_API_KEY=                  # server-side only — never exposed to client
```

```bash
# .env.example (committed to repo)
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
OPENAI_API_KEY=your-openai-api-key
```

The OpenAI key and service role key are used only inside Next.js API routes (`/api/*`). They are never passed to client components.

---

## 8. Agentic Engineering Plan

The project decomposes into 7 GitHub issues, ordered by dependency.

### Phase 1 — Foundation (due Apr 20)

**Issue 1 — Photo Upload**
- Set up Supabase project, Storage buckets, and RLS policies
- Build the two-step upload UI in Next.js (face → space → next)
- Generate pre-signed PUT URLs server-side; upload directly from browser
- Confirm photos are accessible via pre-signed GET URLs

**Issue 2 — AI Profile Generation**
- Build `/api/generate-profile` route with GPT-4o vision call
- Parse and validate JSON response; handle edge cases (unclear photo, API error)
- Display generated profile + tags to user in a confirmation screen
- Build `/api/confirm-profile` to persist confirmed profiles to Supabase

**Issue 3 — User Profile Page**
- Read confirmed user row from Supabase
- Render face photo, space photo, AI description, and tag pills
- This page is the source of truth for what goes into browse cards

**Milestone check (Apr 20):** Photo upload works end-to-end, GPT-4o returns a profile, basic profile page renders.

---

### Phase 2 — Core Features (due May 4)

**Issue 4 — Browse View**
- Query all `is_confirmed = true` users from Supabase
- Render profile cards: face photo + description + tags
- Seed 5–6 demo accounts with pre-generated profiles for the demo
- Add basic tag filtering UI (optional stretch)

**Issue 5 — Group Matching and Scene Recommendation**
- Implement rule-based tag matching function (server-side)
- Build group view: member avatars, shared tags, scene name + description
- Seed group records for demo users so the view is never empty

**Milestone check (May 4):** Full AI flow works, browse view shows ≥ 5 cards, mid-checkpoint review complete.

---

### Phase 3 — Polish and Deploy (due May 18)

**Issue 6 — Frontend Styling**
- Apply a warm, editorial aesthetic: muted palette, generous whitespace, serif accent font for profile descriptions
- Avoid swipe-card and neon dating app patterns
- Ensure mobile responsiveness for the upload and browse flows

**Issue 7 — Deployment**
- Connect GitHub repo to Vercel; configure production environment variables
- Run Supabase migrations via CLI in CI
- Smoke-test on a fresh browser (incognito) and a different device
- Commit `.env.example`

**Milestone check (May 18):** App live at public URL, all acceptance criteria met.

---

## 9. Acceptance Criteria Mapping

| Criterion | Covered by |
|---|---|
| Upload 2 photos → AI profile in < 30s | Issue 1 + 2; GPT-4o with `max_tokens: 300` targets ~5–10s |
| Profile displayed with tags before saving | Issue 2 confirmation screen |
| Browse view shows ≥ 5 profiles | Issue 4 + seeded demo accounts |
| Group view shows 4–6 users + scene | Issue 5 |
| Deployed to public URL | Issue 7 (Vercel) |
| Works on fresh device/browser | Issue 7 smoke test |
| `.env.example` in repo | Issue 7 |

---

## 10. Key Risks and Mitigations

| Risk | Mitigation |
|---|---|
| GPT-4o returns malformed JSON | Wrap parse in try/catch; retry once with explicit "return only valid JSON" addendum |
| Photo upload too slow for demo | Use Supabase pre-signed direct upload (skips server); compress images client-side before upload |
| OpenAI API rate limits or cost overrun | Cache generated profiles (never regenerate on page reload); set spend alerts in OpenAI dashboard |
| Group matching returns empty group on demo day | Pre-seed 6 demo users covering all 8 tag types; new user always shares ≥ 1 tag |
| Supabase RLS blocks browse query | Write and test RLS policies in local Supabase dev before pushing to production |