# Soulmate AI — Architecture Document

**Developer:** Iris Yang  
**Client:** Lewis Liu  
**Date:** April 6, 2026

---

## 1. System Overview

Soulmate AI is a web application with three layers: a Next.js frontend, Supabase as the backend-as-a-service layer handling Postgres and Storage, and OpenAI GPT-4o as the AI inference engine. The user journey moves through four stages: photo upload, AI profile generation, browse, and group match with scene recommendation.

Since this is an MVP demo, there is no user authentication. Users interact with the app directly without signing up or logging in.

```
User Browser (Next.js)
        │
        ├──► Supabase Storage      (photo uploads)
        ├──► Supabase Postgres     (users, groups tables)
        └──► Next.js API Routes
                  │
                  └──► OpenAI GPT-4o API   (vision + text generation)
```

---

## 2. Tech Stack Justification

| Layer | Choice | Justification |
|---|---|---|
| Frontend | Next.js (App Router) | Server components reduce client JS bundle. API routes keep the OpenAI key server-side only. Vercel deployment is zero-config. |
| Database | Supabase Postgres | Built-in Storage for photo hosting. Simple table structure fits the demo scope. Real-time subscriptions available for future chat feature. |
| AI | OpenAI GPT-4o | Accepts image and text in a single request. Strong vision quality for face and space photo interpretation. Well-documented for structured JSON output. |
| Hosting | Vercel | Git-based automated deploys. Environment variable management. Edge network for fast photo upload pre-signed URL generation. |

---

## 3. Data Model

### Table: `users`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, default `gen_random_uuid()` |
| `face_photo_url` | `text` | Supabase Storage URL |
| `space_photo_url` | `text` | Supabase Storage URL |
| `ai_profile` | `text` | GPT-4o generated natural language description |
| `lifestyle_tags` | `text[]` | For example `{artistic, minimalist}` |
| `is_confirmed` | `boolean` | True only after user confirms the generated profile. This field is not in the original SPEC data model but is needed to separate the "preview before saving" step from the final saved state. |
| `created_at` | `timestamptz` | Default `now()` |

---

### Table: `groups`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key |
| `member_ids` | `uuid[]` | Array of `users.id` values |
| `shared_tags` | `text[]` | Tags used to form this group |
| `suggested_scene` | `text` | Short name, for example "Fuel Coffee" |
| `scene_description` | `text` | One-sentence description of the scene |
| `created_at` | `timestamptz` | Default `now()` |

---

### Supabase Storage Buckets

| Bucket | Access | Purpose |
|---|---|---|
| `face-photos` | Private, pre-signed URLs | User face uploads |
| `space-photos` | Private, pre-signed URLs | Living space uploads |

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
    │     (client uploads directly via pre-signed PUT URL)
    │
    ▼
Next.js API Route  /api/generate-profile
    │
    │  2. Generate fresh pre-signed GET URLs for both photos
    │     (always generate new URLs right before the GPT-4o call
    │      to avoid expiration issues)
    │
    │  3. Send structured prompt to GPT-4o:
    │     - System: "You are a lifestyle analyst. Return only valid JSON
    │       with no markdown fences or extra text."
    │     - User: [face image] [space image]
    │       "Analyze these two photos and return:
    │        { profile: string, tags: string[] }
    │        Profile: 2 to 3 sentences, warm and observational tone.
    │        Tags: 1 to 2 from [artistic, minimalist, outdoorsy, cozy,
    │              social, intellectual, adventurous, homebody]"
    │
    ▼
GPT-4o Response
    │
    │  4. Parse response:
    │     - Strip any markdown code fences (```json ... ```) before parsing
    │     - JSON.parse inside try/catch
    │     - If parse fails, retry once with an explicit
    │       "return only valid JSON" addendum
    │     - Validate that profile is a non-empty string
    │       and tags is a non-empty array
    │
    │  5. Return parsed { profile, tags } to client
    │     for user confirmation display
    │     (NOT yet saved to database)
    │
    ▼
User confirms → POST /api/confirm-profile
    │
    │  6. Write user row to Supabase Postgres
    │     { face_photo_url, space_photo_url, ai_profile, lifestyle_tags,
    │       is_confirmed: true }
```

**GPT-4o prompt engineering notes:**
- Explicitly ask for JSON-only output with no markdown fences.
- Include a fallback instruction: if a photo is unclear, return a generic tag like "social" rather than failing.
- Set `max_tokens: 300` to keep responses fast and cost-controlled.
- Use `temperature: 0.7` for natural, slightly varied output across users.

---

## 6. Group Matching Logic (Demo Scope)

For Demo Day, matching is rule-based using preset logic. No ML is required.

```
matchGroup(newUser):
  1. Load all confirmed users from Supabase
  2. Find users sharing at least 1 lifestyle tag with newUser
  3. If matching pool has 3 or more users, form a group of 4 to 6
     - For the demo, select users by earliest created_at
       (deterministic ordering so the demo is reproducible)
  4. Apply scene mapping based on the most common shared tag:
       artistic        → "Henry Art Gallery, UW"
       minimalist      → "Victrola Coffee Roasters"
       outdoorsy       → "Tiger Mountain Trail, Issaquah"
       cozy            → "Ada's Technical Books & Cafe"
       social          → "Optimism Brewing Co."
       intellectual    → "Elliott Bay Book Company"
       adventurous     → "REI Flagship, Seattle"
       homebody        → "Volunteer Park Conservatory"
  5. Insert row into groups table
  6. Return group to client
```

For the demo, 5 to 6 pre-seeded accounts cover all 8 tag categories so a new user always lands in a non-empty group. If multiple tags tie for most common, the system picks the first one alphabetically.

---

## 7. Environment Variables

```bash
# .env.local (never committed)

# These two are used by the Supabase client on both server and client side
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# SERVER-SIDE ONLY: never import these in client components
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
```

```bash
# .env.example (committed to repo)

# Supabase client keys (safe for browser)
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Server-side only. Used in /api/* routes. Never expose to the client.
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
OPENAI_API_KEY=your-openai-api-key
```

---

## 8. Agentic Engineering Plan

The project decomposes into 7 GitHub issues, ordered by dependency.

### Phase 1: Foundation (due Apr 20)

**Issue 1: Photo Upload**
- Set up Supabase project, Storage buckets, and access policies
- Build the two-step upload UI in Next.js (face photo, then space photo, then next)
- Generate pre-signed PUT URLs server-side and upload directly from the browser
- Confirm photos are accessible via pre-signed GET URLs

**Issue 2: AI Profile Generation**
- Build `/api/generate-profile` route with GPT-4o vision call
- Strip markdown fences before JSON.parse, wrap in try/catch, retry once on failure
- Display generated profile and tags to the user in a confirmation screen
- Build `/api/confirm-profile` to persist confirmed profiles to Supabase

**Issue 3: User Profile Page**
- Read confirmed user row from Supabase
- Render face photo, space photo, AI description, and tag pills
- This page is the source of truth for what goes into browse cards

**Milestone check (Apr 20):** Photo upload works end to end. GPT-4o returns a profile. Basic profile page renders.

---

### Phase 2: Core Features (due May 4)

**Issue 4: Browse View**
- Query all users where `is_confirmed = true` from Supabase
- Render profile cards showing face photo, description, and tags
- Seed 5 to 6 demo accounts with pre-generated profiles for the demo
- Add basic tag filtering UI (optional stretch)

**Issue 5: Group Matching and Scene Recommendation**
- Implement rule-based tag matching function on the server side
- Build group view showing member avatars, shared tags, scene name, and description
- Seed group records for demo users so the view is never empty

**Milestone check (May 4):** Full AI flow works. Browse view shows 5 or more cards. Mid-checkpoint review complete.

---

### Phase 3: Polish and Deploy (due May 18)

**Issue 6: Frontend Styling**
- Apply a warm, editorial aesthetic with a muted palette, generous whitespace, and a serif accent font for profile descriptions
- Avoid swipe-card and neon dating app patterns
- Ensure mobile responsiveness for the upload and browse flows

**Issue 7: Deployment**
- Connect GitHub repo to Vercel and configure production environment variables
- Create database tables in Supabase dashboard SQL Editor
- Smoke-test on a fresh browser (incognito) and a different device
- Commit `.env.example`

**Milestone check (May 18):** App live at public URL. All acceptance criteria met.

---

## 9. Acceptance Criteria Mapping

| Criterion | Covered by |
|---|---|
| Upload 2 photos and receive AI profile in under 30 seconds | Issue 1 + 2. GPT-4o with `max_tokens: 300` targets 5 to 10 seconds. |
| Profile displayed with tags before saving | Issue 2 confirmation screen |
| Browse view shows at least 5 profiles | Issue 4 + seeded demo accounts |
| Group view shows 4 to 6 users with a scene | Issue 5 |
| Deployed to public URL | Issue 7, Vercel |
| Works on fresh device or browser | Issue 7 smoke test |
| `.env.example` in repo | Issue 7 |

---

## 10. Key Risks and Mitigations

| Risk | Mitigation |
|---|---|
| GPT-4o returns malformed JSON | Strip markdown fences before parsing. Wrap in try/catch. Retry once with an explicit "return only valid JSON" instruction. |
| Pre-signed URL expires before GPT-4o call | Always generate a fresh pre-signed GET URL immediately before sending to GPT-4o. |
| Photo upload too slow for demo | Use Supabase pre-signed direct upload from the browser. Compress images client-side before upload. |
| OpenAI API rate limits or cost overrun | Cache generated profiles so they are never regenerated on page reload. Set spend alerts in OpenAI dashboard. |
| Group matching returns empty group on demo day | Pre-seed 6 demo users covering all 8 tag types. A new user always shares at least 1 tag. |
