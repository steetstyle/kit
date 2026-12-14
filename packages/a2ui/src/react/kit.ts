// Kit catalog token names → role classes, shared by the web and native renderers (NativeWind reads the same classes).
import * as React from "react";
import { readableTone, type Gap, type Padding, type Radius, type SurfaceName, type TextStyle, type Tone } from "../core/kit-catalog.ts";

export const GAP_CLASS: Record<Gap, string> = { none: "gap-0", xs: "gap-1", sm: "gap-2", md: "gap-3", lg: "gap-4", xl: "gap-6", "2xl": "gap-8", form: "gap-stack-form", page: "gap-stack-page" };
export const PADDING_CLASS: Record<Padding, string> = { none: "p-0", xs: "p-1", sm: "p-2", md: "p-3", lg: "p-4", xl: "p-6", "2xl": "p-8", card: "p-inset-card" };
export const RADIUS_CLASS: Record<Radius, string> = { none: "rounded-none", sm: "rounded-sm", md: "rounded-md", lg: "rounded-lg", xl: "rounded-xl", full: "rounded-full" };
/** Content on a fill is on-surface: every fill below pairs with it (tokens `pairs`). */
export const SURFACE_CLASS: Record<Exclude<SurfaceName, "popover">, string> = {
  none: "",
  "surface-1": "bg-surface-1 text-on-surface",
  "surface-2": "bg-surface-2 text-on-surface",
  "surface-3": "bg-surface-3 text-on-surface",
  neutral: "bg-neutral-subtle text-on-surface",
  brand: "bg-brand-subtle text-on-surface",
  positive: "bg-positive-subtle text-on-surface",
  warning: "bg-warning-subtle text-on-surface",
  negative: "bg-negative-subtle text-on-surface",
  info: "bg-info-subtle text-on-surface",
};
export const TEXT_STYLE_CLASS: Record<TextStyle, string> = {
  display: "text-display font-heading",
  "display-sm": "text-display-sm font-heading",
  "heading-lg": "text-heading-lg font-heading",
  "heading-md": "text-heading-md font-heading",
  "heading-sm": "text-heading-sm font-heading",
  "body-lg": "text-body-lg",
  "body-md": "text-body-md",
  label: "text-label font-medium",
  caption: "text-caption",
  footnote: "text-footnote",
  code: "text-code font-mono",
};
export const TONE_CLASS: Record<Tone, string> = {
  default: "text-on-surface",
  subtle: "text-on-surface-subtle",
  subtlest: "text-on-surface-subtlest",
  brand: "text-on-surface-brand",
  positive: "text-on-surface-positive",
  warning: "text-on-surface-warning",
  negative: "text-on-surface-negative",
  info: "text-on-surface-info",
};
export const ICON_SIZE_CLASS = { sm: "size-icon-sm", md: "size-icon-md", lg: "size-icon-lg", xl: "size-icon-xl" } as const;
export const TEXT_ALIGN_CLASS = { start: "text-left", center: "text-center", end: "text-right" } as const;
export const CHART_HEIGHT_CLASS = { sm: "h-40", md: "h-56", lg: "h-72" } as const;

const pick = <T extends Record<string, string>>(map: T, value: unknown, fallback?: keyof T): string =>
  typeof value === "string" && value in map ? map[value as keyof T] : fallback ? map[fallback] : "";

/** Layout classes for gap / padding / surface / radius / border. */
export function layoutClasses(node: Record<string, unknown>, defaults: { gap?: Gap; padding?: Padding } = {}) {
  return [
    pick(GAP_CLASS, node.gap, defaults.gap ?? "sm"),
    pick(PADDING_CLASS, node.padding, defaults.padding),
    pick(SURFACE_CLASS, node.surface),
    pick(RADIUS_CLASS, node.radius),
    node.border === true ? "border border-line" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The fill text is drawn on: set by containers with a surface, read by Text and Icon to keep their tone readable. */
export const SurfaceContext = React.createContext<SurfaceName>("none");

/** A container's fill for its children: its own surface, or the one it sits on. */
export function useChildSurface(surface: unknown): SurfaceName {
  const parent = React.useContext(SurfaceContext);
  return typeof surface === "string" && surface in SURFACE_CLASS && surface !== "none" ? (surface as SurfaceName) : parent;
}

/** Tone class that is readable on the current fill. */
export function useToneClass(tone: unknown, fallback: Tone = "default"): string {
  const surface = React.useContext(SurfaceContext);
  return TONE_CLASS[readableTone(surface, tone ?? fallback)];
}

export { pick };

/** Up to two initials, Turkish-aware ("çağla öztürk" → "ÇÖ"). */
export const initials = (name: string, locale?: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toLocaleUpperCase(locale ?? "tr-TR"))
    .join("");

/** Plain text of a value for tables, key/value lists and chart summaries. */
export const cellText = (v: unknown, locale?: string) => (typeof v === "number" ? v.toLocaleString(locale) : v === undefined || v === null ? "" : String(v));
