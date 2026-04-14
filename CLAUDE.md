# CLAUDE.md

## Project Overview

Soulmate AI is a dating app that uses AI-powered photo analysis to generate user profiles. Users upload two photos (one face photo, one living space photo), GPT-4o analyzes them and writes a personality description with lifestyle tags, then users are grouped with similar people and shown a real-world meetup scene suggestion.

This is an MVP demo for a course project. There is no user authentication. The focus is on getting the core AI flow working end to end.

## Tech Stack

- Frontend: Next.js with App Router
- Database and Storage: Supabase (Postgres + Storage buckets)
- AI: OpenAI GPT-4o (vision + text generation)
- Hosting: Vercel

## Project Structure

```
app/
├── page.tsx                  # Landing page
├── upload/
│   └── page.tsx              # Two-photo upload flow
├── profile/
│   └── page.tsx              # AI-generated profile confirmation
├── browse/
│   └── page.tsx              # Browse other users' profile cards
├── group/
│   └── page.tsx              # Group match + scene recommendation
└── api/
    ├── generate-profile/
    │   └── route.ts          # POST: sends photos to GPT-4o, returns profile + tags
    └── confirm-profile/
        └── route.ts          # POST: saves confirmed profile to Supabase
```

## Key Development Rules

- No user authentication. This is a demo MVP without login or signup.
- OpenAI API key and Supabase service role key are server-side only. They must only be used inside files under `app/api/`. Never import them in client components.
- Environment variables prefixed with `NEXT_PUBLIC_` are safe for client-side use. All others are server-side only.
- When calling GPT-4o, always generate a fresh pre-signed GET URL for the photos right before the API call. Do not reuse old URLs.
- When parsing GPT-4o responses, strip markdown code fences (```json ... ```) before JSON.parse. Always wrap parsing in try/catch and retry once on failure.
- Photos are uploaded to Supabase Storage via pre-signed PUT URLs. The browser uploads directly to Supabase, not through our server.
- Group matching and scene recommendations use preset rules and simulated data for the demo. No ML is needed.

## Data Model

Two tables in Supabase Postgres:

**users** table: id (uuid), face_photo_url (text), space_photo_url (text), ai_profile (text), lifestyle_tags (text[]), is_confirmed (boolean), created_at (timestamptz)

**groups** table: id (uuid), member_ids (uuid[]), shared_tags (text[]), suggested_scene (text), scene_description (text), created_at (timestamptz)

Two Storage buckets: `face-photos` and `space-photos`, both private with pre-signed URL access.

## Common Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server at localhost:3000
```

## Environment Variables

Required in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=       # server-side only
OPENAI_API_KEY=                  # server-side only
```

## Current Phase

Phase 1 (due April 20): Build photo upload flow, AI profile generation with GPT-4o, and basic profile page. Focus on Issues 1, 2, and 3.

## Code Style

- Use TypeScript
- Use functional components with hooks
- Keep API route handlers clean and focused on one task
- Handle errors gracefully with try/catch and user-friendly error messages
- Write clear commit messages describing what changed
