import type { Density, Mode as ResolvedMode, ThemeName } from "@kit/tokens/native/themes";
import { defaultDensity as tokenDefaultDensity, defaultTheme as tokenDefaultTheme, densities, themes } from "@kit/tokens/native/themes";
import { tokens } from "@kit/tokens";
import { PortalHost } from "@rn-primitives/portal";
import { vars } from "nativewind";
import * as React from "react";
import { useColorScheme, View } from "react-native";
import { FontContext, resolveFontStack, WeightContext, type ResolvedFonts } from "../lib/fonts";

export type Mode = ResolvedMode | "system";

interface ThemeState {
  theme: ThemeName;
  mode: Mode;
  density: Density;
  resolvedMode: ResolvedMode;
  setTheme: (t: ThemeName) => void;
  setMode: (m: Mode) => void;
  setDensity: (d: Density) => void;
}

const ThemeContext = React.createContext<ThemeState | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemeName;
  defaultMode?: Mode;
  defaultDensity?: Density;
  /** Called on every change, e.g. to persist with AsyncStorage or MMKV. */
  onChange?: (state: { theme: ThemeName; mode: Mode; density: Density }) => void;
  /** Font families the app loaded with expo-font (e.g. ["Inter"]); a theme font in this list is used as is on iOS / Android. */
  fontFamilies?: readonly string[];
}

/**
 * Applies a theme, light / dark mode and density as CSS variables (NativeWind vars()).
 * Renders the PortalHost inside the themed view, so dialogs, selects and menus get the same variables.
 */
export function ThemeProvider({ children, defaultTheme = tokenDefaultTheme, defaultMode = "system", defaultDensity = tokenDefaultDensity, onChange, fontFamilies }: ThemeProviderProps) {
  const [theme, setTheme] = React.useState<ThemeName>(defaultTheme);
  const [mode, setMode] = React.useState<Mode>(defaultMode);
  const [density, setDensity] = React.useState<Density>(defaultDensity);
  // Modes come from the token variables below, never from `dark:` classes, so the system scheme is read from
  // React Native directly. (NativeWind's own setColorScheme made React warn about components that had not mounted yet.)
  const system = useColorScheme();
  const resolvedMode: ResolvedMode = (mode === "system" ? system : mode) === "dark" ? "dark" : "light";

  React.useEffect(() => {
    onChange?.({ theme, mode, density });
  }, [theme, mode, density, onChange]);

  const style = React.useMemo(() => vars({ ...themes[theme][resolvedMode], ...densities[density] }), [theme, resolvedMode, density]);
  const value = React.useMemo(() => ({ theme, mode, density, resolvedMode, setTheme, setMode, setDensity }), [theme, mode, density, resolvedMode]);

  const fonts = React.useMemo<ResolvedFonts>(() => {
    const f = (tokens.themes as Record<string, { fonts?: Record<string, string> }>)[theme]?.fonts ?? {};
    return { sans: resolveFontStack(f.sans, fontFamilies), heading: resolveFontStack(f.heading, fontFamilies), mono: resolveFontStack(f.mono, fontFamilies), reading: resolveFontStack(f.reading ?? f.sans, fontFamilies) };
  }, [theme, fontFamilies]);

  const weights = React.useMemo(() => (tokens.themes as Record<string, { weights?: Record<string, number> }>)[theme]?.weights ?? {}, [theme]);

  return (
    <WeightContext.Provider value={weights}>
    <FontContext.Provider value={fonts}>
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1 }, style]} className="bg-surface-1">
        {children}
        <PortalHost />
      </View>
    </ThemeContext.Provider>
    </FontContext.Provider>
    </WeightContext.Provider>
  );
}

/** Throws outside the provider; with { optional: true } it returns null there instead (for code that works with or without it). */
export function useTheme(): ThemeState;
export function useTheme(options: { optional: true }): ThemeState | null;
export function useTheme(options?: { optional?: boolean }): ThemeState | null {
  const ctx = React.useContext(ThemeContext);
  if (!ctx && !options?.optional) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
