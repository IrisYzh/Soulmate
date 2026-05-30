# Soulmate AI — Updated Project Timeline

**Developer:** Iris Yang
**Client:** Lewis Liu
**Last Updated:** May 3, 2026

---

## Milestone Overview

| Milestone | Due Date | Status |
|-----------|----------|--------|
| Phase 1 — Foundation | Apr 20, 2026 | Done |
| Phase 2 — Core Features (Mid-Point Check) | May 4, 2026 | Done |
| Phase 3 — Polish and Deploy | May 18, 2026 | Upcoming |

---

## Phase 1 — Foundation

**Due:** April 20, 2026
**Status:** Done

### Issue 1: Photo Upload
- [x] Set up Supabase project, Storage buckets, and access policies
- [x] Build the two-step upload UI (face photo, then space photo)
- [x] Generate pre-signed PUT URLs server-side and upload directly from the browser
- [x] Confirm photos are accessible via pre-signed GET URLs

### Issue 2: AI Profile Generation
- [x] Build `/api/generate-profile` route with GPT-4o vision call
- [x] Strip markdown fences before JSON.parse, wrap in try/catch, retry once on failure
- [x] Display generated profile and tags on a confirmation screen
- [x] Build `/api/confirm-profile` to persist confirmed profiles to Supabase

### Issue 3: User Profile Page
- [x] Read confirmed user row from Supabase
- [x] Render face photo, space photo, AI description, and tag pills

**Milestone check (Apr 20):** Photo upload works end to end. GPT-4o returns a profile. Basic profile page renders.

---

## Phase 2 — Core Features

**Due:** May 4, 2026
**Status:** Done

### Issue 4: Browse View
- [x] Query all confirmed users from Supabase
- [x] Render profile cards showing face photo, description, and tags
- [x] Seed 5–6 demo accounts with pre-generated profiles

### Issue 5: Group Matching and Scene Recommendation
- [x] Implement rule-based tag matching on the server side
- [x] Build group view showing member avatars, shared tags, scene name, and description
- [x] Seed group records for demo users so the view is never empty

**Milestone check (May 4):** Full AI flow works. Browse view shows 5 or more cards. Mid-checkpoint review complete.

---

## Phase 3 — Polish and Deploy

**Due:** May 18, 2026
**Status:** Upcoming

### Issue 6: Frontend Styling
- [ ] Apply warm, editorial aesthetic with muted palette and serif accent font
- [ ] Avoid swipe-card and neon dating app patterns
- [ ] Ensure mobile responsiveness for upload and browse flows

### Issue 7: Deployment
- [ ] Connect GitHub repo to Vercel and configure production environment variables
- [ ] Create database tables in Supabase dashboard SQL Editor
- [ ] Smoke-test on a fresh browser (incognito) and a different device
- [ ] Commit `.env.example`

**Milestone check (May 18):** App live at public URL. All acceptance criteria met.

---

## Acceptance Criteria Checklist

| Criterion | Status |
|-----------|--------|
| Upload 2 photos and receive AI profile in under 30 seconds | Done |
| Profile displayed with tags before saving | Done |
| Browse view shows at least 5 profiles | Done |
| Group view shows 4–6 users with a scene | Done |
| Deployed to public URL | Upcoming |
| Works on fresh device or browser | Upcoming |
| `.env.example` in repo | Upcoming |
