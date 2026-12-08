"use client";

import { tokens, type Density, type ThemeName } from "@kit/tokens";
import { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, useTheme, type Mode } from "@kit/ui";

const themeNames = Object.keys(tokens.themes) as ThemeName[];
const densities = (Object.keys(tokens.density) as Density[]).filter((d) => !d.startsWith("$"));

/** Theme, mode and density pickers. Every value comes from the token file. */
export function ThemeSwitcher() {
  const { theme, setTheme, mode, setMode, density, setDensity } = useTheme();
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="theme">Tema</Label>
        <Select value={theme} onValueChange={(v) => setTheme(v as ThemeName)}>
          <SelectTrigger id="theme" size="sm" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {themeNames.map((n) => (
              <SelectItem key={n} value={n}>
                {tokens.themes[n].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="mode">Görünüm</Label>
        <Select value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <SelectTrigger id="mode" size="sm" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="system">Sistem</SelectItem>
            <SelectItem value="light">Açık</SelectItem>
            <SelectItem value="dark">Koyu</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="density">Yoğunluk</Label>
        <Select value={density ?? "auto"} onValueChange={(v) => setDensity(v === "auto" ? undefined : (v as Density))}>
          <SelectTrigger id="density" size="sm" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">Otomatik</SelectItem>
            {densities.map((d) => (
              <SelectItem key={d} value={d}>
                {d}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
