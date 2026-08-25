# Band 7

An IELTS trainer for one learner working towards Academic Band 7.5. Next.js 16
App Router, React 19, TypeScript, Tailwind v4, Drizzle + Postgres (Supabase),
better-auth, and the Anthropic SDK for generated exercises and essay marking.

`README.md` is the full guide — setup, Supabase, the design system, deployment.
This file is only the things that are expensive to rediscover.

## Commands

```bash
npm run dev                    # localhost:3000
npm run typecheck              # tsc --noEmit
npm run lint                   # eslint
npm run build                  # next build
npm run db:generate            # after editing src/lib/db/schema.ts
npm run db:migrate             # applies drizzle/*.sql
```

Before calling a change done: `npm run typecheck && npm run lint && npm run build`.

**There is no test suite yet** — no runner, no test files. Those three commands
plus walking the affected screen in a browser are the whole safety net, so do
walk it. If you add tests, add the runner and a `test` script with them.

## Rules that bite

- **Any new table must call `.enableRLS()`.** Supabase exposes `public` through
  PostgREST, so a table without it is readable with the anon key — that is how
  `account` password hashes would leak. RLS with zero policies denies everyone;
  the app connects as table owner and owners bypass RLS.
- **Two connection strings.** The app uses the Supabase *transaction* pooler on
  port **6543**; drizzle-kit needs the *session* pooler on **5432** via
  `MIGRATION_DATABASE_URL`. The direct `db.<ref>.supabase.co` host is IPv6-only —
  don't use it. `prepare: false` is mandatory for PgBouncer and must stay.
- **`next start` serves a stale `.next`.** After a schema change, `rm -rf .next`
  before rebuilding or you will debug a ghost.
- **Migrations run from the dev machine**, never from the Vercel build.
- **Never trust a model's output shape.** Every generator re-validates with zod
  and has a `sanitise…` pass for invariants the model can't be relied on to
  keep. `sanitiseVocabSet` can drop items below the generation minimum, which is
  why stored sets read back with `storedVocabSetSchema` (min 1), not
  `vocabSetSchema` (min 4).
- **Supabase Free pauses after 7 days** with no database request. Unpause by
  hand in the dashboard; no data is lost.

## Deliberate choices — don't "fix" these

- **`@anthropic-ai/sdk` directly, not the Vercel AI SDK.** Structured output is
  a forced single tool call. This avoids AI-SDK version churn.
- **better-auth, not next-auth** (v5 is still beta). better-auth 1.7 needs an
  `issuer` column on `account`.
- **Fonts self-hosted via `@fontsource*`, not `next/font/google`.** The build
  must work with no network access to fonts.googleapis.com.
- **No `NEXT_PUBLIC_APP_URL`.** The browser auth client takes no `baseURL` and
  uses whatever origin served the page. Server-side, `src/lib/site-url.ts`
  derives the origin and the trusted origins — change it there, not at call
  sites.
- **Colour is never hard-coded.** Five inks are a functional skill code
  (Listening blue, Reading green, Writing red, Speaking amber, Language purple),
  defined as tokens in `src/app/globals.css` for both themes. Components read
  `text-skill` / `border-skill` / `bg-skill` from the `--c` property that
  `<SkillScope>` sets. Adding a hex value to a component is a bug.
- React 19's `react-hooks/immutability` rejects DOM mutation in event handlers —
  see the theme toggle's `useSyncExternalStore`.

## Auth and email

- Email/password only. `requireEmailVerification` is **on**, so sign-up returns
  `token: null` and creates no session — the form must show a "check your inbox"
  state rather than redirecting. Signing in unverified returns 403
  `EMAIL_NOT_VERIFIED` and re-sends the link.
- Password reset revokes every existing session
  (`revokeSessionsOnPasswordReset`). better-auth does **not** do this by default.
- The mailed reset link points at `/api/auth/reset-password/<token>`, which
  validates and then redirects to `/reset-password?token=…` or
  `?error=INVALID_TOKEN` — the page handles both. `requestPasswordReset`
  requires a `redirectTo`; without one the callback endpoint errors.
- `src/lib/email.ts` calls Resend's REST API with plain `fetch` — no npm
  dependency on purpose. **With no `RESEND_API_KEY` nothing is sent and the link
  is printed to the server log.** That is the intended local-development path;
  use it to test the flow end to end.
- Turning verification on required migration `0002_grandfather_verified_users`.
  Any future rule that gates existing accounts needs the same treatment.

## Layout

`src/app/(auth)/` sign-in, sign-up, forgot/reset password, verify email ·
`src/app/(app)/` everything behind the session guard · `src/lib/ai/` prompts,
schemas, descriptors · `src/lib/db/` Drizzle schema and connection ·
`src/lib/plan/` the twelve-week plan as typed data.

Every practice module writes to the shared `exercise` / `attempt` / `error_log`
tables, which is why the heat map, streak and progress pages work for a new
module with no extra plumbing. **Follow the five-step recipe in README's
"Adding a practice module" rather than inventing tables.**

## UI primitives

`src/components/ui.tsx` — `Card`, `Button`, `Field`, `inputClass`, `Table`,
`SkillScope`, `SplitBar`. `buttonClass(variant, className)` exists so a `<Link>`
can look like a button; wrapping a `<Button>` in a `<Link>` produces invalid
`<a><button>` nesting. `src/components/auth-shell.tsx` has `AuthHeading` and
`Notice` for the auth screens.
