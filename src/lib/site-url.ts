/**
 * Where this deployment lives.
 *
 * On Vercel you don't know the URL until after the first deploy, which makes
 * BETTER_AUTH_URL a chicken-and-egg problem. So it's optional: set it and it
 * wins, leave it and we read Vercel's own environment variables.
 *
 *   VERCEL_PROJECT_PRODUCTION_URL — the stable production domain, same on
 *     every deploy, which is what session cookies should be bound to.
 *   VERCEL_URL — this specific deployment (a new hostname per preview).
 */
export function siteURL(): string {
  const explicit = process.env.BETTER_AUTH_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) return `https://${production}`;

  const deployment = process.env.VERCEL_URL?.trim();
  if (deployment) return `https://${deployment}`;

  return "http://localhost:3000";
}

/**
 * Origins allowed to post to the auth endpoints. The production domain plus
 * this deployment's own hostnames, so preview deployments can sign in without
 * trusting every `*.vercel.app` on the internet.
 */
export function trustedOrigins(): string[] {
  const origins = new Set<string>([siteURL()]);

  for (const host of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    const trimmed = host?.trim();
    if (trimmed) origins.add(`https://${trimmed}`);
  }

  return [...origins];
}
