"use client";

import * as React from "react";

type Theme = "light" | "dark";
type ThemePreference = Theme | "system";

interface ThemeCtx {
  theme: Theme;            // resolved theme actually applied
  preference: ThemePreference; // user choice
  setPreference: (p: ThemePreference) => void;
  toggle: () => void;
}

const ThemeContext = React.createContext<ThemeCtx | null>(null);
const STORAGE_KEY = "voltstore.theme";

function resolveSystemTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredPreference(): ThemePreference {
  if (typeof window === "undefined") return "light";
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  return "light"; // brand default
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = React.useState<ThemePreference>("light");
  const [theme, setTheme] = React.useState<Theme>("light");

  // Hydrate from storage on mount
  React.useEffect(() => {
    const stored = readStoredPreference();
    setPreferenceState(stored);
    const resolved = stored === "system" ? resolveSystemTheme() : stored;
    setTheme(resolved);
  }, []);

  // Apply to <html>
  React.useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-theme", theme);
  }, [theme]);

  // Re-resolve when preference changes
  React.useEffect(() => {
    const resolved = preference === "system" ? resolveSystemTheme() : preference;
    setTheme(resolved);
  }, [preference]);

  // Listen to OS changes only when in "system" mode
  React.useEffect(() => {
    if (preference !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const handler = () => setTheme(mq.matches ? "light" : "dark");
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [preference]);

  const setPreference = React.useCallback((p: ThemePreference) => {
    window.localStorage.setItem(STORAGE_KEY, p);
    // brief transition class so colors crossfade
    const html = document.documentElement;
    html.classList.add("theme-fade");
    window.setTimeout(() => html.classList.remove("theme-fade"), 500);
    setPreferenceState(p);
  }, []);

  const toggle = React.useCallback(() => {
    setPreference(theme === "light" ? "dark" : "light");
  }, [theme, setPreference]);

  const value = React.useMemo<ThemeCtx>(
    () => ({ theme, preference, setPreference, toggle }),
    [theme, preference, setPreference, toggle]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within <ThemeProvider>");
  return ctx;
}

/* No-FOUC script — inline this in <head> BEFORE React hydrates,
   so the correct theme is applied on first paint. */
export const ThemeScript = () => (
  <script
    // eslint-disable-next-line react/no-danger
    dangerouslySetInnerHTML={{
      __html: `(() => {
        try {
          const k = '${STORAGE_KEY}';
          const stored = localStorage.getItem(k);
          const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          const t = stored === 'light' || stored === 'dark' ? stored : (stored === 'system' ? system : 'light');
          document.documentElement.setAttribute('data-theme', t);
        } catch (e) {
          document.documentElement.setAttribute('data-theme', 'light');
        }
      })();`,
    }}
  />
);
