import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db, schema } from "@/lib/db";
import { siteURL, trustedOrigins } from "@/lib/site-url";

export const auth = betterAuth({
  baseURL: siteURL(),
  trustedOrigins: trustedOrigins(),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    // Single-learner setups don't want an SMTP dependency on day one.
    // Turn this on once you wire up an email provider.
    requireEmailVerification: false,
    minPasswordLength: 10,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh the cookie at most daily
  },
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
  // nextCookies() must stay last: it flushes Set-Cookie from server actions.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
