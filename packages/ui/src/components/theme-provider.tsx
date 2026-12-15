"use client";

import type { Density, ThemeName } from "@kit/tokens";
import * as React from "react";
import { THEME_STORAGE_KEY as STORAGE_KEY, type Mode } from "../lib/theme-script";

export type { Mode };

interface ThemeState {
  theme: ThemeName;
  mode: Mode;
  /** undefined = automatic: compact/comfortable by default, touch on coarse pointers. */
  density: Density | undefined;
  resolvedMode: "light" | "dark";
  setTheme: (t: ThemeName) => void;
  setMode: (m: Mode) => void;
  setDensity: (d: Density | undefined) => void;
}

const ThemeContext = React.createContext<ThemeState | null>(null);

interface Stored {
  theme?: ThemeName;
  mode?: Mode;
  density?: Density;
}

function read(): Stored {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Stored;
  } catch {
    return {};
  }
}

function apply(theme: ThemeName, mode: "light" | "dark", density: Density | undefined) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.mode = mode;
  root.classList.toggle("dark", mode === "dark");
  if (density) root.dataset.density = density;
  else delete root.dataset.density;
}

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemeName;
  defaultMode?: Mode;
  defaultDensity?: Density;
  /** Remember the choice in localStorage (default true). */
  persist?: boolean;
}

/**
 * Sets data-theme, data-mode (+ .dark) and data-density on <html>. Portalled parts
 * (dialogs, menus, toasts) render into <body>, so the document root is the right place.
 * Pair with themeScript() from @kit/ui/lib/theme-script in <head> to avoid a flash.
 */
export function ThemeProvider({ children, defaultTheme = "electric" as ThemeName, defaultMode = "system", defaultDensity, persist = true }: ThemeProviderProps) {
  const [theme, setTheme] = React.useState<ThemeName>(defaultTheme);
  const [mode, setMode] = React.useState<Mode>(defaultMode);
  const [density, setDensity] = React.useState<Density | undefined>(defaultDensity);
  const [systemDark, setSystemDark] = React.useState(false);

  React.useEffect(() => {
    if (!persist) return;
    const s = read();
    if (s.theme) setTheme(s.theme);
    if (s.mode) setMode(s.mode);
    if (s.density) setDensity(s.density);
  }, [persist]);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const on = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const resolvedMode = mode === "system" ? (systemDark ? "dark" : "light") : mode;

  React.useEffect(() => {
    apply(theme, resolvedMode, density);
    if (persist) localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, mode, density }));
  }, [theme, mode, resolvedMode, density, persist]);

  const value = React.useMemo(
    () => ({ theme, mode, density, resolvedMode, setTheme, setMode, setDensity }),
    [theme, mode, density, resolvedMode],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Throws outside the provider; with { optional: true } it returns null there instead (for code that works with or without it). */
export function useTheme(): ThemeState;
export function useTheme(options: { optional: true }): ThemeState | null;
export function useTheme(options?: { optional?: boolean }): ThemeState | null {
  const ctx = React.useContext(ThemeContext);
  if (!ctx && !options?.optional) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
