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
