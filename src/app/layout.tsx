import type { Metadata } from "next";

// Self-hosted fonts. Bundled with the app rather than fetched from Google at
// build time, so builds work offline and the page makes no third-party request.
import "@fontsource-variable/archivo";
import "@fontsource-variable/source-serif-4";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Band 7 — IELTS training",
    template: "%s · Band 7",
  },
  description:
    "A twelve-week IELTS Academic training plan with daily generated practice across vocabulary, reading, grammar, writing and speaking.",
};

/**
 * Applies the saved theme before first paint so the page never flashes
 * the wrong palette. Kept tiny and inline on purpose.
 */
const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
