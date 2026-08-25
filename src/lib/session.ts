import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { id, today } from "@/lib/utils";

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  profile: typeof schema.profile.$inferSelect;
};

/**
 * Server-side guard. Redirects to sign-in when there is no session, and
 * lazily creates the learner profile on first authenticated request so
 * every page below can assume it exists.
 */
export async function requireUser(): Promise<CurrentUser> {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  const userId = session.user.id;
  const rows = await db
    .select()
    .from(schema.profile)
    .where(eq(schema.profile.userId, userId))
    .limit(1);

  let profile = rows[0];
  if (!profile) {
    const inserted = await db
      .insert(schema.profile)
      .values({ userId, planStart: today() })
      .onConflictDoNothing()
      .returning();
    profile =
      inserted[0] ??
      (
        await db
          .select()
          .from(schema.profile)
          .where(eq(schema.profile.userId, userId))
          .limit(1)
      )[0];
  }

  return {
    id: userId,
    name: session.user.name,
    email: session.user.email,
    profile,
  };
}

/** For route handlers: returns null instead of redirecting. */
export async function currentUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.user?.id ?? null;
}

export { id };
