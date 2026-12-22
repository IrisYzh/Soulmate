# Soulmate AI — Architecture Document

**Developer:** Iris Yang
**Client:** Lewis Liu
**Last updated:** May 25, 2026

---

## 1. System Overview

Soulmate AI is a web application with three layers: a Next.js frontend, Supabase as the backend-as-a-service layer handling Postgres + Storage + Auth, and OpenAI GPT-4o as the AI inference engine.

The user journey now spans five stages: sign up → onboarding (basics + photos → AI reads profile + tags) → browse matched candidates → join a circle → chat with members ahead of an IRL meetup.

```
User Browser (Next.js — Sphere design system)
        │
        ├──► Supabase Auth         (email/password sessions)
        ├──► Supabase Storage      (private photo buckets, signed URLs)
        ├──► Supabase Postgres     (users, groups, group_messages)
        └──► Next.js API Routes
                  │
                  └──► OpenAI GPT-4o API   (profile generation,
                                            circle title + scene)
```

---

## 2. Tech Stack Justification

| Layer | Choice | Justification |
|---|---|---|
| Frontend | Next.js 16 (App Router) | Server components keep secrets server-side. Mixes server + client components seamlessly for the auth-gated flows. Turbopack dev server. |
| Auth | Supabase Auth | Email + password sessions via `@supabase/ssr`. Sessions read from cookies in server components. Service-role client used only inside `app/api/*` routes. |
| Database | Supabase Postgres | Built-in Storage for photo hosting. Array columns make tag matching trivial. RLS supported when we tighten production. |
| AI | OpenAI GPT-4o | Two roles: (1) reads face + scene photos to write a profile + pick lifestyle tags; (2) writes a circle title + recommends a venue from the shared vibes + member cities. |
| Hosting | Vercel | Git-based deploys, env var management, edge functions for signed-URL generation. |
| Design | Custom "Sphere" system | Bone (#F2EDE3) + cream (#FBF6EC) palette, ink #171415, highlight #3683F1. Fraunces serif (italic for emphasis) + Inter sans. Asymmetric blob border-radii for organic shapes. See `components/sphere/`. |

---

## 3. Data Model

### Table: `users`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key. Matches `auth.users.id` for real users. Demo seed users have random uuids. |
| `display_name` | `text` | Set during signup → stored in user_metadata.username → copied here on confirm. Editable later. |
| `city` | `text` | Free-form, used by AI to localize circle scene suggestions. |
| `age` | `int` | Free-form integer (13–120 validated). |
| `face_photo_url` | `text` | Storage path in `face-photos` bucket. The photo can show the user doing anything — not just a headshot. |
| `space_photo_url` | `text` | Storage path in `space-photos` bucket. Any scene that captures their vibe (bedroom, café, trail, workshop…). |
| `ai_profile` | `text` | GPT-4o-generated first-person blurb. Editable from the Me page. |
| `lifestyle_tags` | `text[]` | 3–6 tags from the predefined 15-tag library (see §6). Enforced both client-side and in `/api/profile` PATCH. |
| `custom_tags` | `text[]` | Legacy — older profiles had AI-generated free-form tags. New profiles never write to this. Kept for backwards compat. |
| `is_confirmed` | `boolean` | True only after the user finishes onboarding (confirms the AI-generated profile). Filtering in browse uses this. |
| `created_at` | `timestamptz` | Default `now()`. |

### Table: `groups`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key. |
| `member_ids` | `uuid[]` | The algorithmically-suggested composition (current user + up to 4 matched others). All members are guaranteed to have every tag in `shared_tags`. |
| `joined_ids` | `uuid[]` | Subset of `member_ids` who have explicitly tapped "join this circle". Empty until users opt in. Drives lobby vs explore visibility. |
| `shared_tags` | `text[]` | 1–3 lifestyle tags that define the circle. Every member has *all* of them. |
| `title` | `text` | AI-generated evocative name (e.g. "Quiet Bookshop Society"). |
| `suggested_scene` | `text` | AI-recommended real-ish venue + neighborhood (e.g. "Elliott Bay Book Company · Capitol Hill"). |
| `scene_description` | `text` | One-sentence pitch for the meetup. |
| `meeting_at` | `timestamptz` | When the circle is scheduled to meet IRL. Computed deterministically (next Saturday 7:30 PM) at creation; drives the live countdown. |
| `created_at` | `timestamptz` | Default `now()`. |

### Table: `group_messages`

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key. |
| `group_id` | `uuid` | FK → `groups.id` (cascade delete). |
| `user_id` | `uuid` | Sender. *Not* a FK (demo seed users aren't in auth.users), so joins are done in code, not via PostgREST embedding. |
| `message` | `text` | Plain text body. |
| `created_at` | `timestamptz` | Default `now()`. |

Index: `(group_id, created_at)` for chat history reads.

### Supabase Storage Buckets

| Bucket | Access | Purpose |
|---|---|---|
| `face-photos` | Private, signed URLs only | Uploaded directly from the browser via signed PUT; served via short-lived signed GET. |
| `space-photos` | Private, signed URLs only | Same pattern. |

The anon key has zero direct storage access — all uploads go through `/api/upload` (service-role-issued signed PUT URLs) and all reads go through signed GETs generated inside `app/api/*` routes.

---

## 4. Application Routes

### Pages

```
app/
├── page.tsx                      # Landing / entry
├── login/page.tsx                # Sphere-styled sign-in
├── signup/page.tsx               # Username + email + password
├── upload/page.tsx               # 3-step sphere onboarding flow
│                                 # (used for both signup and "re-shoot")
├── profile/page.tsx              # Legacy confirmation view (still reachable
│                                 # via /profile?facePhotoPath=...)
├── browse/
│   ├── page.tsx                  # Explore — people + circles tabs
│   └── ExploreClient.tsx
├── group/
│   ├── page.tsx                  # "chat rooms." — joined circles list
│   ├── GroupLobbyClient.tsx
│   └── chat/page.tsx             # Live chat for a circle
├── circle/[id]/
│   ├── page.tsx                  # Joined-only circle details (members,
│   │                             # invitation, shared vibes)
│   └── CircleDetailClient.tsx
└── me/
    ├── page.tsx                  # Profile + stats + editable vibes
    ├── EditProfileClient.tsx
    └── VibesEditor.tsx
```

### API routes

```
app/api/
├── upload/                       # POST → signed PUT URLs for face+space
├── generate-profile/             # POST → GPT-4o reads photos, returns
│                                 #         profile + 3-5 lifestyle tags
├── confirm-profile/              # POST → upsert confirmed profile
├── rewrite-profile/              # POST → GPT-4o rewrites ai_profile or custom_tags (life clues) from the saved photos
├── profile/                      # PATCH → edit ai_profile, lifestyleTags,
│                                 #         displayName, city, age.
│                                 #         Side effect: changing tags
│                                 #         deletes the user's candidate
│                                 #         circles so they get regenerated.
├── generate-group/               # POST → GPT-4o writes a circle title +
│                                 #         scene from sharedTags + cities
├── groups/                       # GET ?id=… → group meta + members
│   └── [id]/join/                # POST → add current user to joined_ids
├── messages/                     # GET ?groupId=… → messages with signed
│                                 #   avatar URLs
│                                 # POST → send message
└── seed/                         # POST → upsert 6 demo users (DB-first,
                                  #        idempotent)
```

---

## 5. AI Profile Generation Flow

```
/upload (sphere 3-step onboarding)
   │
   │  Step 1: basics (name + age + city) — held in client state
   │  Step 2: pick "you" photo + "your world" photo
   │
   ▼ next ▶
Step 3: analyzing
   │
   │  POST /api/upload  → signed PUT URLs for both buckets
   │  Browser uploads both photos directly to Supabase Storage
   │
   │  POST /api/generate-profile  { facePhotoPath, spacePhotoPath }
   │     ├─ Generate FRESH signed GET URLs right before the GPT-4o call
   │     │  (always; never reuse old URLs — they expire)
   │     ├─ Send to GPT-4o:
   │     │   system: "You are helping create fun, casual dating app
   │     │           profiles. Write in first-person. Return JSON only."
   │     │   user:   [face image] [scene image]
   │     │           "Photo 1 ('you'): could be portrait OR them doing
   │     │            something. Photo 2 ('your world'): any meaningful
   │     │            scene. Return { profile, predefined_tags }.
   │     │            profile: 2-3 sentences in first person.
   │     │            predefined_tags: 3-5 from the 15-tag list.
   │     │            Never select both 'homebody' AND 'outdoorsy'."
   │     ├─ Strip ```json fences, JSON.parse inside try/catch
   │     ├─ Retry once with stricter "JSON only" instruction on parse failure
   │     ├─ Filter tags → only allowed values, dedupe, drop conflicting
   │     │  antonyms (see lib/tagRules.ts), cap at 6
   │     └─ Returns { profile, predefined_tags, facePhotoUrl, spacePhotoUrl }
   │
   ▼ auto-advance ▶
Step 4: confirm
   │
   │  User can edit the AI text + toggle tags (3-6 enforced).
   │  When happy:
   │  POST /api/confirm-profile  → upsert users row with is_confirmed=true.
   │
   ▼
/me (redirect)
```

**Key engineering rules** (project CLAUDE.md):
- OpenAI key and service-role key are server-side only, used only under `app/api/`.
- Always generate fresh signed URLs immediately before calling GPT-4o.
- Strip markdown code fences before `JSON.parse`. Wrap in try/catch. Retry once.
- Lifestyle tag count is enforced 3–6 both client-side (VibesEditor / Upload confirm) and in `/api/profile` PATCH + `/api/confirm-profile`.

---

## 6. The 15 Lifestyle Tags

Maintained in `lib/types.ts` as the `LifestyleTag` union. Three categories:

| Category | Tags |
|---|---|
| Interests (10) | artistic, foodie, music-lover, gamer, anime, bookworm, crafting, coffee-lover, traveler, outdoorsy |
| Lifestyle (3) | fitness, homebody, vegetarian |
| Identity (2) | pet-parent, lgbtq+ |

Each tag maps to one of 8 sphere palette swatches in `components/sphere/tokens.ts:TAG_TO_SPHERE`.

### Antonym rule

Defined in `lib/tagRules.ts:ANTONYM_PAIRS`. Currently one pair:

- `homebody` ↔ `outdoorsy`

The AI prompt is told never to pick both. The post-process filter (`dedupeAntonyms`) drops the second one if the AI ignores it. The client editors (VibesEditor + Upload confirm step) auto-deselect the antonym when the user picks the other side.

---

## 7. Group Matching Logic

A circle is built around a defining vibe subset (1–3 shared tags) such that **every** member has **all** of them. Algorithm in `lib/circleGen.ts:matchCircle`:

```
for size in [3, 2, 1]:                           # prefer the most specific
  for each subset of (currentUser.lifestyle_tags, size):
    matches = others.filter(u => subset ⊆ u.lifestyle_tags)
    if matches.length ≥ 2 (so total ≥ 3):       # MIN_CIRCLE_SIZE
      remember best
  if found, break

circle = {
  sharedTags: chosen subset (1-3 tags),
  members:    [currentUser, ...up to 4 best matches]
}
```

If no subset yields ≥ 2 other matches, no circle is created (the user just sees an empty `/browse > circles` until more matching users sign up). This guarantees:

1. The circle is internally consistent — every member has every shared tag.
2. The circle is socially interesting — at least 3 people.

After matching, `lib/circleGen.ts:ensureCandidateCircle` calls `/api/generate-group` (GPT-4o) with `{ sharedTags, cities }` to get a title + suggested scene + scene description, picks the next Saturday 7:30 PM as `meeting_at`, and inserts the row with `joined_ids = []`.

---

## 8. Candidate → Join Flow

The split between **matched** (in `member_ids`) and **joined** (in `joined_ids`) drives where a circle shows up:

```
ensureCandidateCircle runs on /browse visit
    │  inserts groups row with member_ids = composition, joined_ids = []
    ▼
/browse?tab=circles    shows where  member_ids ∋ me  ∧  joined_ids ∌ me
    │
    │  user taps "join this circle"
    ▼
POST /api/groups/[id]/join   adds me to joined_ids
    │  redirects to /group/chat?groupId=…
    ▼
/group                 shows where  joined_ids ∋ me
/circle/[id]           gated by    joined_ids ∋ me  (non-members redirect)
/group/chat            no auth gate beyond login — UI gates entry
```

**When vibes change**: `/api/profile` PATCH with new `lifestyleTags` deletes the user's *candidate* circles (member, not joined), so `ensureCandidateCircle` re-runs on the next browse with the fresh tag set. Joined circles are left alone — changing your vibes doesn't kick you out of a chat you're already in.

---

## 9. Sphere Design System

Files: `components/sphere/` (tokens, icons, SphereHeader).

| Token | Value | Used for |
|---|---|---|
| `SPHERE_BG` | `#F2EDE3` (bone) | Page background |
| `SPHERE_CREAM` | `#FBF6EC` | Surface tiles, drawer, name pills |
| `SPHERE_INK` | `#171415` | Primary text, button fills, borders |
| `SPHERE_INK2` | `#6B5F58` | Secondary text |
| `SPHERE_HIGHLIGHT` | `#3683F1` | Highlight blue — AI badge, name accents, like button |

**Typography**: Fraunces serif (display, italic for emphasis) + Inter sans (UI). Loaded via `next/font/google` in `app/layout.tsx`.

**Shapes**: Asymmetric `border-radius` strings in `SPHERE_SHAPES` (portraits) and `TAG_SHAPES` (tag balloons) give every blob a hand-drawn feel.

**Palette swatches**: 8 named colors (kiwi, pink, babyblue, forest, cream, ember, marigold, lilac). Each tag maps to one swatch.

**Group accents**: `groupAccent(id)` hashes a group's UUID to one of 7 swatches so the same circle uses the same chip color across explore card / lobby / chat / details.

---

## 10. Environment Variables

```bash
# .env.local (never committed)

# Used by the Supabase client on both server and client side
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

# Server-side only — never import these in client components
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=

# Optional: used by lib/groupAI.ts to build the fetch URL when /api/generate-group
# is called from another server-side context. Falls back to localhost in dev.
NEXT_PUBLIC_SITE_URL=
```

---

## 11. Project Phases (historical)

The work decomposed into 7 GitHub issues + a sphere-design refactor that landed in May.

### Phase 1: Foundation ✅
- Issue 1: Photo upload with Supabase Storage + signed URLs
- Issue 2: AI profile generation via GPT-4o
- Issue 3: User profile page

### Phase 2: Core features ✅
- Issue 4: Browse view
- Issue 5: Group matching + scene recommendation
- Issue 6: Auth (signup, login, sessions)
- Issue 7: Group chat with messages table

### Phase 3: Sphere redesign + iteration ✅
- Reskinned every screen with the sphere design system from a Claude Design handoff
- Added editable Me page (vibes, soul story, photos)
- Added candidate/join split for circles
- Added AI-generated circle title + scene (replacing hardcoded SCENE_MAP)
- Added meeting_at + live countdown
- Refactored 15-tag library twice (dropped personality tags → richer interest/identity set)
- Added antonym rule (homebody ↔ outdoorsy)

---

## 12. Acceptance Criteria Mapping

| Criterion | Where covered |
|---|---|
| Upload 2 photos and receive AI profile in under 30 seconds | `/upload` step 2 → `/api/generate-profile`. GPT-4o ~5-10s. |
| Profile + tags shown before saving | `/upload` step 4 (confirm) — editable text + tag toggles before `/api/confirm-profile`. |
| Browse view shows confirmed users sharing ≥ 1 lifestyle tag | `app/browse/page.tsx` filter |
| Group view shows 3-5 members with a scene + countdown | `app/group/page.tsx` + `app/circle/[id]/` |
| User can join / leave a circle explicitly | `POST /api/groups/[id]/join` (leave not yet implemented) |
| Chat persists messages | `group_messages` table + `/api/messages` |
| Deployed to public URL | Vercel |
| `.env.example` in repo | yes |

---

## 13. Key Risks and Mitigations

| Risk | Mitigation |
|---|---|
| GPT-4o returns malformed JSON | Strip code fences before `JSON.parse`. Try/catch + retry once with stricter "JSON only" instruction. |
| Signed URL expires before GPT-4o call | Always generate fresh signed GET URL immediately before the call. |
| Photo upload too slow | Browser uploads directly to Supabase via signed PUT — no proxy through the API server. |
| OpenAI cost overrun | `max_tokens` capped (400 for profile, 220 for group). Profile is cached in `users.ai_profile`. Group title is cached in `groups.title`. Regeneration only triggered explicitly (re-shoot or vibes change). |
| AI picks contradictory tags (homebody + outdoorsy) | Antonym list in `lib/tagRules.ts` + prompt instruction + post-process filter. |
| Demo user pool empty on first visit | `ensureCandidateCircle` is lazy — runs on first `/browse` load. `seed` route is DB-first idempotent (re-runnable safely). |
| Chat sender shown without an avatar | `group_messages.user_id` has no FK to `public.users.id` (demo seed users have no auth IDs), so messages GET fetches users separately and stitches signed avatar URLs in code, not via PostgREST embed. |
| Auth bypass via deep-linked chat URL | UI gating only — `/group/chat` doesn't enforce membership. Acceptable for demo; would tighten with RLS or an explicit check in `/api/messages` POST before launch. |
