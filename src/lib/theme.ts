export type ThemeChoice = "light" | "dark" | "system";

/**
 * The theme lives in localStorage and on <html data-theme>, both of which are
 * external stores as far as React is concerned. Exposing them through
 * useSyncExternalStore keeps reads consistent and avoids a hydration mismatch:
 * the server snapshot is always "system", and the real value arrives on the
 * client's first commit.
 */

const listeners = new Set<() => void>();

export function subscribeTheme(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function getThemeSnapshot(): ThemeChoice {
  try {
    const stored = localStorage.getItem("theme");
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // private mode or blocked storage
  }
  return "system";
}

export function getThemeServerSnapshot(): ThemeChoice {
  return "system";
}

export function setTheme(choice: ThemeChoice): void {
  try {
    if (choice === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", choice);
  } catch {
    // the DOM change below still applies for this session
  }

  const root = document.documentElement;
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;

  for (const listener of listeners) listener();
}
