import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db, schema } from "@/lib/db";
import { sendEmailVerification, sendPasswordResetEmail } from "@/lib/email";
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
    requireEmailVerification: true,
    minPasswordLength: 10,
    // Short enough that a leaked inbox isn't a standing key to the account.
    resetPasswordTokenExpiresIn: 60 * 60, // 1 hour
    // If the reason for the reset was that someone else had the old password,
    // leaving their session alive would defeat the whole exercise.
    revokeSessionsOnPasswordReset: true,
    /**
     * `url` already carries the token and the callback. It points at
     * /api/auth/reset-password/<token>, which checks the token is still live
     * and only then bounces to /reset-password?token=… — so an expired link
     * fails on better-auth's own route rather than in our form.
     */
    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail({ to: user.email, name: user.name, url });
    },
  },
  emailVerification: {
    // 24h: long enough to survive a night, short enough to matter.
    expiresIn: 60 * 60 * 24,
    sendOnSignUp: true,
    // Signing in with an unconfirmed address re-sends the link, so nobody is
    // stranded by a mail that never arrived.
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmailVerification({ to: user.email, name: user.name, url });
    },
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
