# Soulmate AI

Soulmate AI is a dating app that replaces manual profile setup with AI-powered photo analysis. Upload two photos and let the AI describe who you are. Then meet a small group of people who share your lifestyle aesthetic in a real-world scene that suits you all — saving you time and reducing the frustration of writing a profile from scratch.

**Live demo:** [soulmate-neon.vercel.app](https://soulmate-neon.vercel.app/)

---

## The Problem

Most dating apps rely on users to fill out their own profiles, choosing an age, a gender, and writing a short bio. This makes misrepresentation effortless and nearly impossible to detect. The result is a feed of strangers whose profiles tell you very little about who they actually are. Trust is low, pressure is high, and 1-on-1 cold messaging feels awkward for most people.

## The Solution

Soulmate AI uses two photos to build your profile automatically. One photo of your face, one photo of your living space or a place you love. GPT-4o analyzes both and writes a short description of your personality and lifestyle. You get matched with a small group of 4 to 6 people who share your aesthetic, and the app suggests a real-world scene where you could naturally meet.

---

## Core Features

- Two-photo upload flow with no manual forms
- GPT-4o powered profile generation from face and space photos
- Lifestyle aesthetic tagging (for example: artistic, minimalist, outdoorsy)
- Browse view showing other users' AI-generated profiles
- Group matching based on shared lifestyle tags
- Real-world scene recommendation for each group

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router) + React 19 + Tailwind CSS 4
- **Backend & Database:** Supabase (Postgres + Storage + Auth)
- **AI:** OpenAI GPT-4o (vision + text generation)
- **Hosting:** Vercel
- **Tests:** Vitest

---

## Reproducing This Project

Follow these steps exactly to run Soulmate AI from a clean checkout. Every result in the live demo is reproducible by following this section.

### 1. Prerequisites

- **Node.js 20 or newer** (the project is developed and deployed on Node 24). Check with `node -v`.
- **npm** (ships with Node).
- A **Supabase** project — free tier is fine. Sign up at https://supabase.com.
- An **OpenAI API key** with access to GPT-4o. Get one at https://platform.openai.com.

### 2. Clone and install

```bash
git clone <this-repo-url>
cd final-project-codebase-liulew20-1
npm install
```

### 3. Configure environment variables

Copy the example file and fill in real values:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

| Variable | Where to find it | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL | Safe for the browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon/public key | Safe for the browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → service_role key | **Server-side only — never expose** |
| `OPENAI_API_KEY` | OpenAI → API keys | **Server-side only** |
| `ADMIN_SEED_TOKEN` | Generate with `openssl rand -hex 32` | Required to seed in production; optional in dev |

> `.env.local` is gitignored. Never commit it. Server-side keys (`SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`) are only read inside `app/api/` routes and must never appear in client components.

### 4. Set up the Supabase database and storage

Open your Supabase project → **SQL Editor** and run the following scripts **in order**. Each is idempotent (safe to re-run).

1. `supabase/setup.sql` — creates the `face-photos` and `space-photos` storage buckets, the `users`, `groups`, and `group_messages` tables, and all row-level-security policies.
2. `supabase/migration_add_custom_tags.sql` — adds `users.custom_tags`.
3. `supabase/migration_ai_groups_and_user_location.sql` — adds `users.display_name`, `users.city`, `users.age`, and group title/meeting fields.
4. `supabase/migration_joined_ids.sql` — adds `groups.joined_ids`.

All four are required before seeding will succeed, because the seed data writes to the columns added by the migrations.

> **Auth:** the app uses Supabase email/password authentication, which is enabled by default on new Supabase projects. No extra configuration is needed. Protected routes are `/upload`, `/me`, and `/group` (see `middleware.ts`).

### 5. Run the app

```bash
npm run dev
```

Open http://localhost:3000.

### 6. Seed demo profiles (so the browse grid isn't empty)

With the dev server running, populate 6 demo users:

```bash
curl -X POST http://localhost:3000/api/seed
```

In **development**, the seed endpoint works without a token (it prints a warning). In **production** you must pass your token:

```bash
curl -X POST https://<your-deployment>/api/seed \
  -H "Authorization: Bearer $ADMIN_SEED_TOKEN"
```

The seed route is idempotent — existing demo users are updated, missing ones are inserted. It downloads placeholder photos from picsum.photos and uploads them into your Supabase storage buckets.

### 7. Run the tests

```bash
npm test            # run once
npm run test:watch  # watch mode
```

These cover the pure matching/tagging/UI-token logic (`lib/tagRules.ts`, `lib/groupAI.ts`, `lib/circleGen.ts`, and design tokens). They do not require Supabase or OpenAI credentials.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server at http://localhost:3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run Next.js lint |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run tests in watch mode |

---

## Project Structure

```
app/
├── page.tsx                  # Landing page
├── login/, signup/           # Supabase email/password auth
├── upload/                   # Two-photo upload flow
├── profile/                  # AI-generated profile confirmation
├── browse/                   # Browse other users' profile cards
├── group/                    # Group match + scene + chat
├── circle/[id]/              # Circle detail view
├── me/                       # Edit own profile / vibes
└── api/
    ├── generate-profile/     # POST: sends photos to GPT-4o, returns profile + vibes + life clues
    ├── confirm-profile/      # POST: saves confirmed profile to Supabase
    ├── rewrite-profile/      # POST: GPT-4o rewrites the intro or the life clues from saved photos
    ├── generate-group/       # AI group generation
    ├── groups/               # Group CRUD + join/leave
    ├── messages/             # Group chat messages
    ├── upload/               # Pre-signed upload URL handling
    └── seed/                 # POST: seed demo users (token-gated)
components/                   # Shared UI (BottomNav, Sphere map/header)
lib/                          # Supabase clients, matching rules, types
supabase/                     # SQL setup + migrations
tests/                        # Vitest unit tests
```

For a deeper design breakdown, see [`ARCHITECTURE.md`](./ARCHITECTURE.md). For security notes, see [`SECURITY.md`](./SECURITY.md).

---

## Deployment (Vercel)

1. Push the repo to GitHub and import it into Vercel.
2. In the Vercel project → **Settings → Environment Variables**, add all five variables from step 3 above (`ADMIN_SEED_TOKEN` is required in production).
3. Deploy. Vercel auto-detects the Next.js framework — no extra build config is needed.
4. After the first deploy, seed demo data with the token-authenticated `curl` command shown in step 6.

---

## Troubleshooting

- **Browse page is empty** — you haven't seeded yet. Run the seed command in step 6.
- **Seed returns 401 in production** — set `ADMIN_SEED_TOKEN` in Vercel and pass it as a `Bearer` token.
- **"column does not exist" on seed** — you skipped one of the migrations in step 4. Run all four SQL scripts in order.
- **Redirected to `/login`** — `/upload`, `/me`, and `/group` require a logged-in account. Sign up first.
- **GPT-4o errors** — confirm `OPENAI_API_KEY` is valid and has GPT-4o access.

---

## Developer
Iris Yang

## Client
Lewis Liu

## Development Fee
40 GIX Bucks

---

## Timeline and Progress Check-ins

| Date | Required Progress |
|---|---|
| Apr 20, 2026 | Basic architecture is complete. Photo upload flow works. At least one photo can be uploaded and sent to GPT-4o. A basic profile page displays the AI-generated result. |
| May 4, 2026 | Core AI flow is fully functional. Both photo upload and profile generation work end to end. Browse view is complete with at least 5 profile cards. Mid-checkpoint review complete. |
| May 18, 2026 | App is fully deployed to a publicly accessible URL. Group matching and scene recommendation views are complete using preset data. Automated deployments are configured. Environment variables are set up securely. A `.env.example` file is provided. The app works correctly on a fresh device or browser. |

---

## Revenue Model

Soulmate AI plans to monetize through a freemium subscription model. Free users can generate one profile and browse the feed. Premium subscribers get unlimited profile regeneration, access to more group matches per week, and early access to new scene categories. A future revenue stream could include partnerships with venues (art galleries, cafes, activity spaces) that are featured as suggested meetup scenes.
</content>
</invoke>
