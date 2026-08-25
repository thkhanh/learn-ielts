# Band 7

A twelve-week IELTS Academic training app. It holds the plan, generates daily
practice for your level, marks your Task 2 essays against the public band
descriptors, and keeps an error log whose tallest bar tells you what to work on
next.

Built with Next.js 16 (App Router), Postgres via Drizzle, better-auth, and the
Anthropic API for generation and marking.

---

## Getting it running

### 1. Install

```bash
npm install
```

### 2. A Postgres database

Any Postgres works — locally, or hosted on Supabase or Neon. TLS is turned on
automatically for any non-local host, so you don't need `?sslmode=require`.

**Local, via Docker:**

```bash
docker run --name ielts-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
docker exec -it ielts-pg createdb -U postgres ielts
```

**Supabase** — see [Using Supabase](#using-supabase) below; there are two
connection strings and they are not interchangeable.

**Neon** — copy the pooled connection string from the dashboard and use it for
both the app and migrations.

### 3. Environment

```bash
cp .env.example .env.local
```

Then fill in:

| Variable | Required | What it's for |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string |
| `BETTER_AUTH_SECRET` | yes | Session signing key you generate yourself — `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | no | The app's own origin. Derived automatically on Vercel; set it for a custom domain or a non-default local port |
| `RESEND_API_KEY` | no | Sends the password-reset and confirmation emails. Without it they're printed to the server log instead — fine for local work |
| `EMAIL_FROM` | no | Sender address. Defaults to Resend's sandbox sender, which only delivers to the address that owns the Resend account |
| `ANTHROPIC_API_KEY` | no | Enables generated exercises and essay marking. Create one at [platform.claude.com/settings/keys](https://platform.claude.com/settings/keys) |
| `ANTHROPIC_MODEL` | no | Defaults to `claude-sonnet-5` |

Without an API key the app still runs: the plan, the review deck, the mock
tracker and the error log all work. Only generation and marking are disabled,
and they fail with a clear message rather than an error page.

### 4. Migrate and start

```bash
npm run db:migrate
npm run dev
```

Open <http://localhost:3000>, create an account, then set your **plan start
date** in Settings — it's a Monday, and every week, topic and exercise in the
app is derived from it.

---

## Using Supabase

Supabase gives you two connection strings, and the app needs **both** — one for
running, one for migrating. Find them under **Connect** in the project
dashboard.

### Which string goes where

| Use | Pooler | Port | Why |
| --- | --- | --- | --- |
| The app (`DATABASE_URL`) | Transaction | `6543` | Survives serverless; each request borrows a connection instead of holding one |
| Migrations (`db:migrate`, `db:studio`) | Session | `5432` | Migrations run DDL in transactions, which the transaction pooler can't carry |

Both look like this — note the username carries your project ref after a dot:

```
postgresql://postgres.abcdefghijklm:PASSWORD@aws-1-REGION.pooler.supabase.com:6543/postgres
```

Put **both** in `.env.local` — `drizzle.config.ts` reads the file itself and
prefers `MIGRATION_DATABASE_URL` when it's set:

```dotenv
DATABASE_URL=postgresql://postgres.abc:PASSWORD@aws-1-REGION.pooler.supabase.com:6543/postgres
MIGRATION_DATABASE_URL=postgresql://postgres.abc:PASSWORD@aws-1-REGION.pooler.supabase.com:5432/postgres
```

Then the normal commands just work:

```bash
npm run db:migrate
npm run dev
```

On a plain local database, leave `MIGRATION_DATABASE_URL` blank — `DATABASE_URL`
is used for both.

Three things that bite people:

- **URL-encode the password.** `@` becomes `%40`, `#` becomes `%23`, `/`
  becomes `%2F`. A raw `@` splits the URL in the wrong place and you get a
  confusing host-not-found error.
- **Don't use the direct connection** (`db.<ref>.supabase.co`) unless you're on
  IPv6. It's the string the dashboard shows first, and it fails on most home
  and office networks.
- **Prepared statements stay off.** `src/lib/db/index.ts` sets
  `prepare: false`; the transaction pooler breaks without it.

### Row Level Security

Supabase publishes everything in the `public` schema through its auto-generated
REST API. Left alone, that would make the `user`, `session` and `account`
tables — including password hashes — readable by anyone holding the project's
anon key.

Migration `0001_enable_rls` closes that: every table is created with
`.enableRLS()` in `src/lib/db/schema.ts`, and a table with RLS enabled and no
policies denies all access. The app is unaffected, because it connects as the
table owner and owners bypass RLS. Supabase's `anon` and `authenticated` roles
do not.

**Any new table must call `.enableRLS()` too.** Supabase's Security Advisor
will flag it if you forget.

### Free tier

500 MB of database — this app stores text, so you'd need years to approach it.
The real constraint is that **a free project pauses after 7 days with no
database request** and has to be unpaused by hand in the dashboard. Studying
daily keeps it awake on its own; a long break doesn't lose data, it just means
one click before your next session.

---

## Accounts and email

Two things go out by email: a **confirmation link** when an account is created,
and a **reset link** when someone forgets their password. Both are sent through
Resend from `src/lib/email.ts` — plain `fetch` against their REST API, no extra
dependency to keep in step with Next.

**With no `RESEND_API_KEY` set nothing is mailed.** The message, the recipient
and the link are written to the server log instead, so a fresh clone is usable
before you sign up to anything:

```
──────────────────────────────────────────────────────────────
 RESEND_API_KEY is not set — no email was sent.
 To:      you@example.com
 Subject: Reset your Band 7 password
 Link:    http://localhost:3000/api/auth/reset-password/xxxx?callbackURL=…
──────────────────────────────────────────────────────────────
```

Paste the link into the browser and the flow continues as it would from a real
inbox. In production this is a footgun rather than a feature: without the key,
resetting a password means reading the Vercel logs.

### The reset flow

1. `/forgot-password` posts the address to better-auth, which answers the same
   whether or not the account exists — no way to probe for registered emails.
2. The mailed link points at `/api/auth/reset-password/<token>`. better-auth
   checks the token there and only then redirects to `/reset-password?token=…`,
   so a dead link fails before the form is ever drawn.
3. `/reset-password` sets the new password. Doing so **revokes every existing
   session**, which is what you want if the reason for the reset was that
   someone else had the old one.

Tokens last an hour and work once.

### Confirmation

`requireEmailVerification` is on, so a new account has no session until the
link is clicked, and signing in with an unconfirmed address is refused — and
re-sends the link, so nobody is stranded by a mail that never arrived.
Confirming signs you straight in (`autoSignInAfterVerification`) and lands on
`/verify-email`, which forwards to `/today`. Expired links land on the same
page with an error and a box to request another. Those links last 24 hours.

Migration `0002_grandfather_verified_users` marks accounts that already existed
as verified — they were created before the rule and would otherwise be locked
out with no link ever sent.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on :3000 |
| `npm run build` | Production build (also runs the type check) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:generate` | Write a migration from schema changes |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:studio` | Drizzle Studio, a browser UI over the data |

---

## How it's laid out

```
src/
  app/
    (auth)/            sign-in, sign-up
    (app)/             everything behind the session guard
      today/           the daily worksheet — rituals + this week's menu
      plan/            twelve weeks, and a page per week
      practice/        the module shelf
        vocabulary/    generated collocation drills + SM-2 review queue
        writing/       timed Task 2 editor + band-descriptor marking
      progress/        error heat map, mock results, essay history
      settings/        dates, level, target band, daily budget
    api/
      auth/[...all]/   better-auth handler
      practice/…       generation, submission, grading, review
      log/  mocks/     daily activity and mock results
  components/          UI primitives + per-module client components
  lib/
    ai/                prompts, zod schemas, band descriptors, client
    db/                Drizzle schema and connection
    plan/              the twelve-week plan as typed data
    srs.ts             SM-2 scheduling
    queries.ts         read-side queries for the dashboards
```

### The design system

One place: `src/app/globals.css`. A riso-print palette where five inks are a
*functional* skill code — Listening blue, Reading green, Writing red, Speaking
amber, Language lab purple — used consistently everywhere so the colour itself
carries meaning. Light and dark are both defined as token sets on `:root`, so
components never hard-code a colour.

Components pick up their ink from a `--c` custom property set by `<SkillScope>`,
which is why `text-skill` / `border-skill` / `bg-skill` work without a variant
prop on every element.

---

## Adding a practice module

The two built modules set the pattern, and the plumbing is already shared:

1. **Schema** — add a zod schema and a matching JSON Schema in
   `src/lib/ai/schemas.ts`. The JSON Schema is what the model fills in; the zod
   schema is what stops a malformed object reaching the database.
2. **Generator** — a function in `src/lib/ai/<skill>.ts` that calls
   `generateObject` with a system prompt. Add a `sanitise…` function for the
   invariants a model can't be trusted to enforce (see
   `sanitiseVocabSet` — it drops any item whose gap doesn't actually contain the
   target phrase).
3. **Routes** — a `generate` route that stores the result in `exercise`, and a
   `submit` route that writes an `attempt` plus one `error_log` row per miss,
   each with a cause tag.
4. **Runner** — a client component under `src/components/<skill>/`.
5. **Shelf** — flip the module's `status` in `src/app/(app)/practice/page.tsx`
   and add its route to the block in `src/lib/plan/data.ts` so it appears on the
   daily menu.

Nothing else needs touching: the error log, the heat map, the daily log and the
streak all read from those shared tables.

---

## Deploying to Vercel

### 1. Put it in a Git repo

```bash
git init
git add -A
git commit -m "Band 7 IELTS trainer"
gh repo create band7 --private --source=. --push   # or push to GitHub by hand
```

`.env.local` is gitignored, so no secrets travel with the code. Check with
`git status --short` before the first push if you want to be sure.

### 2. Import the project

Go to [vercel.com/new](https://vercel.com/new) and pick the repo. Vercel detects
Next.js on its own — leave the build settings alone.

### 3. Environment variables

Add these under **Settings → Environment Variables** before the first deploy:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Supabase **transaction** pooler string, port `6543` |
| `BETTER_AUTH_SECRET` | A *new* secret — `openssl rand -base64 32`. Don't reuse the local one |
| `ANTHROPIC_API_KEY` | Your key, if you want generation and marking |
| `RESEND_API_KEY` | Your Resend key. Without it nobody can reset a password in production — the link only reaches the Vercel logs |
| `EMAIL_FROM` | A sender on a domain you verified in Resend |

Three you do **not** need: `MIGRATION_DATABASE_URL` (migrations run from your
machine, not from Vercel), `BETTER_AUTH_URL` (derived from
`VERCEL_PROJECT_PRODUCTION_URL` — see `src/lib/site-url.ts`), and
`NEXT_PUBLIC_APP_URL` (the browser client uses whatever origin served the page).

### 4. Migrate the production database

Vercel builds don't run migrations, and they shouldn't — a failed migration
mid-build leaves you with neither a working deploy nor a clean database. Run it
from your machine, once, against the production database:

```bash
MIGRATION_DATABASE_URL="<session pooler string, port 5432>" npm run db:migrate
```

If production and local share one Supabase project, this is already done.

### 5. Deploy

Push to your default branch. Every later push redeploys; every pull request
gets its own preview URL, and preview deployments can sign in because their
hostnames are added to `trustedOrigins` automatically.

### Notes

- **Function duration.** The essay-marking route declares `maxDuration = 120`.
  Hobby allows up to 300s with Fluid compute (on by default), so this fits.
  Marking normally takes 20–40 seconds.
- **Connection pooling.** The Postgres client caps at one connection per
  instance in production. Combined with Supabase's transaction pooler, that
  keeps you well inside the free tier's connection ceiling.
- **A separate database for production** is the tidier choice — a second free
  Supabase project, its own `DATABASE_URL`. Then local experiments can't touch
  your real study history. Run `db:migrate` against each.
- **Custom domain.** Add it in Vercel, then set `BETTER_AUTH_URL` to
  `https://yourdomain.com` so session cookies bind to the domain you actually
  use rather than the `.vercel.app` one.
- **Rotate the secret** and existing sessions all sign out. That's the intended
  behaviour, not a bug.

---

## A note on the marking

`src/lib/ai/descriptors.ts` holds the public Task 2 band descriptors for bands
5–8 as data, and the marking prompt is built from it — so the bands the app
awards and the "why this band" copy in the UI can't drift apart.

The marker is instructed to be accurate rather than kind, because inflated
marking is the most damaging thing an IELTS practice tool can do: it sends you
into the real test expecting a band you haven't earned. Expect a confident,
fluent B2 essay to come back 6.0 or 6.5.

It is still a model, not an examiner. Use it for the *direction* — which
criterion is furthest behind, and which specific sentence is costing you — and
get two essays marked by a human during the twelve weeks, around week 5 and week 9.
