"use client";

import { createAuthClient } from "better-auth/react";

/**
 * No baseURL on purpose. The auth routes are served by this same app, so the
 * client talks to whatever origin the page was loaded from — localhost in dev,
 * the production domain live, the preview hostname in a preview deploy. That
 * removes the most common deployment bug: a hard-coded URL left on localhost.
 */
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
