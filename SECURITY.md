# Security Review

**Last reviewed:** May 25, 2026
**Reviewer:** Iris Yang
**Scope:** Soulmate AI demo, `main` + `Developer-Zihan-Yang` branches

---

## 1. Threat Model (demo scope)

This is a demo / coursework MVP, not a production dating app. The security
posture is calibrated accordingly: protect secrets, keep service-role keys
server-side, and don't ship anything that would let a determined attacker
extract another user's photos or messages. Out of scope: rate-limiting,
DDoS mitigation, formal pen-testing, GDPR/CCPA flows.

| Asset | Sensitivity | Where it lives |
|---|---|---|
| OpenAI API key | High (paid) | `process.env.OPENAI_API_KEY`, server-only |
| Supabase service-role key | High (full DB/storage access) | `process.env.SUPABASE_SERVICE_ROLE_KEY`, server-only |
| User auth sessions | Medium | Supabase Auth (HttpOnly cookies via `@supabase/ssr`) |
| User photos | Medium | Supabase Storage private buckets, signed URLs only |
| User profile text (AI-generated) | Low | Supabase Postgres `public.users.ai_profile` |
| Chat messages | Low | Supabase Postgres `public.group_messages` |

---

## 2. Secrets — current scan

Run on **2026-05-25** against `main` + `Developer-Zihan-Yang`.

| Check | Result |
|---|---|
| OpenAI key pattern (`sk-[A-Za-z0-9_-]{20,}`) in current files | ✅ no matches |
| JWT-like patterns (`eyJ[A-Za-z0-9_.-]{40,}`) in current files | ✅ no matches |
| `.env.local` ever committed to git? | ✅ no — `git log -- .env.local` is empty |
| Any `.env*` files in git history other than `.env.example`? | ✅ no |
| Git history scan for `sk-proj` and any `sk-[A-Za-z0-9_-]{30,}` | ✅ no matches across all commits |

**Result: clean.** No leaked keys have ever been committed.

### How to re-run the scan

```bash
# OpenAI keys in current code
grep -rE "sk-[A-Za-z0-9_-]{20,}" . \
  --include="*.ts" --include="*.tsx" --include="*.json" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git

# JWT-like strings (Supabase keys are JWTs)
grep -rE "eyJ[A-Za-z0-9_.-]{40,}" . \
  --include="*.ts" --include="*.tsx" --include="*.json" --include="*.md" \
  --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git

# Has .env.local ever been committed?
git log --all --full-history -- .env.local

# Any other env file added in history?
git log --all --full-history --diff-filter=A --name-only | grep -E "\.env(\.|$)" | sort -u

# Search whole history for OpenAI key pattern
git log --all -p -G "sk-[A-Za-z0-9_-]{30,}"
```

Re-run before every merge to `main`. If any check returns non-empty output,
**rotate the affected key immediately** (don't just rewrite history).

---

## 3. Environment Variables

All required variables are documented in [`.env.example`](.env.example) with
inline comments explaining client-safe vs server-only. The file lists every
`process.env.X` reference found in the codebase:

| Variable | Side | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | yes | Anonymous JWT — read confirmed users via RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | yes | Bypasses RLS — used only in `app/api/*` and `lib/circleGen.ts`/`lib/storage.ts` (both `import "server-only"`) |
| `OPENAI_API_KEY` | server only | yes | GPT-4o calls in `/api/generate-profile` + `/api/generate-group` |
| `ADMIN_SEED_TOKEN` | server only | prod only | Gates `POST /api/seed` against anonymous use |
| `NEXT_PUBLIC_SITE_URL` | client + server | optional | Override for `lib/groupAI.ts` internal fetch URL |
| `NODE_ENV` | auto | n/a | Set by Next.js / Vercel |
| `VERCEL_URL` | auto | n/a | Set by Vercel runtime |

`.gitignore` excludes `.env.local` (and the more aggressive `.env*` covered by
existing entries).

---

## 4. Architecture-level Protections

| Risk | Protection |
|---|---|
| Service-role key leaks to client | Only imported in `app/api/*` routes via `lib/supabase/server.ts`. Server-only modules (`lib/circleGen.ts`, `lib/groupAI.ts`, `lib/storage.ts`) all use `import "server-only"` which fails the build if pulled into a client component. |
| Photos accessible to anyone with the URL | Storage buckets are private. Signed GET URLs are generated server-side with 1 hour TTL and are no longer included in the `/api/generate-profile` JSON response (see BUG-03 fix). |
| `/api/seed` triggered by anonymous traffic | Gated by `ADMIN_SEED_TOKEN` (see BUG-01 fix). Production refuses requests with no token configured. |
| Misconfigured storage silently breaks photos | All `createSignedUrl` calls now go through `lib/storage.ts:signedPhotoUrl`, which logs server-side on every error (see BUG-09 fix). |
| Auth cookie readable by JS | We use Supabase Auth via `@supabase/ssr`, which sets HttpOnly cookies by default. The old hand-rolled `soulmate_uid` cookie was removed during the auth migration. |
| Concurrent requests creating duplicate circles | `ensureCandidateCircle` re-checks just before INSERT and runs post-INSERT cleanup keeping the oldest candidate (see BUG-02 fix). |
| AI returns malformed JSON | Markdown fences stripped, parse wrapped in try/catch, one retry with stricter instruction, all invalid tags filtered out with a `console.warn` when a fallback is applied. |

---

## 5. Known Limitations (Not Yet Fixed)

These are accepted for the demo. Don't ship as a real product without
addressing them.

| Limitation | Risk | Suggested fix |
|---|---|---|
| `/api/messages` POST only checks `getCurrentUser()` — not whether the user is in the target group's `joined_ids`. | Authenticated user can send messages into any group via crafted requests. | Add `joined_ids` membership check, or enforce via Supabase RLS on `group_messages`. |
| `/group/chat` page is UI-gated only — anyone with a valid `groupId` URL can open the chat client. | Authenticated user can read message history for groups they haven't joined (via the `/api/messages` GET, which has no membership check either). | Same fix as above, on both GET and POST of `/api/messages`. |
| No rate-limiting on any API. | An authenticated user could spam `/api/generate-profile` and run up OpenAI cost. | Add per-user rate limits (e.g. Upstash Ratelimit) on AI-call routes. |
| No CSRF protection on state-changing routes. | Cross-site form submission could trigger writes. | Next.js Server Actions or explicit CSRF tokens. |
| Demo seed users have no `auth.users` entry. | `group_messages.user_id` can't be FK-constrained to `public.users`, which is why the messages GET stitches sender info in code instead of via PostgREST embed. | Either bind demo users to dummy auth accounts, or remove the FK gap by tracking sender display info on the message row. |

---

## 6. Repeatable Pre-Merge Checklist

Before merging any branch into `main`:

1. `npm test` — all suites pass
2. `npm run build` — production build succeeds
3. Re-run the secret scans in §2
4. Diff `.env.example` against `grep -rohE "process\.env\.[A-Z_]+" .` to confirm
   no new env var was added without documentation
5. Visually scan the diff for `console.log` of any `process.env.*` or any
   variable holding a token/key
