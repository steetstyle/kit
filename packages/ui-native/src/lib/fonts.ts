import * as React from "react";
import { Platform } from "react-native";

export type FontRole = "sans" | "heading" | "mono" | "reading";
export type ResolvedFonts = Partial<Record<FontRole, string>>;

import { resolveFontStack as resolve } from "./font-stack";

/** See font-stack.ts; uses the running platform. */
export function resolveFontStack(stack: string | undefined, loaded: readonly string[] = []): string | undefined {
  return resolve(stack, loaded, Platform.OS);
}

export const FontContext = React.createContext<ResolvedFonts>({});

/** The font family for a text: headings use the theme's heading font, code the mono font, long-form text the reading font, the rest the sans font. */
export function useFontFamily(role: FontRole): string | undefined {
  return React.useContext(FontContext)[role];
}

/** The theme's weight for each text style ("label" → 400 in a theme with light labels). */
export const WeightContext = React.createContext<Record<string, number>>({});

const EXPLICIT_WEIGHT = /\bfont-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)\b/;

/** The weight the theme gives the last text-<style> class, unless a font-<weight> class sets one. */
export function useTextWeight(classes: string): string | undefined {
  const weights = React.useContext(WeightContext);
  if (EXPLICIT_WEIGHT.test(classes)) return undefined;
  let found: string | undefined;
  for (const m of classes.matchAll(/(?:^|\s)text-([a-z]+(?:-[a-z]+)*)(?=\s|$)/g)) if (weights[m[1]] !== undefined) found = m[1];
  return found === undefined ? undefined : String(weights[found]);
}
