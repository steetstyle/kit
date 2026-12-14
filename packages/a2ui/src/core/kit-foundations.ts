// Kit catalog foundations: the token names an agent may use and the rules that keep text readable.

/* ── Foundations: token names an agent may use. Renderers map each to a role class, never to a raw value. ── */

/** Gap and padding steps (4px grid). `form` and `page` follow density (the stack-* roles); `card` is the card inset. */
export const SPACE = ["none", "xs", "sm", "md", "lg", "xl", "2xl"] as const;
export const GAP = [...SPACE, "form", "page"] as const;
export const PADDING = [...SPACE, "card"] as const;
/** Fills. The tone fills are the soft (-subtle) ones; text on them stays readable in every theme and mode. */
export const SURFACE = ["none", "surface-1", "surface-2", "surface-3", "neutral", "brand", "positive", "warning", "negative", "info"] as const;
export const RADIUS = ["none", "sm", "md", "lg", "xl", "full"] as const;
export const TEXT_STYLE = ["display", "display-sm", "heading-lg", "heading-md", "heading-sm", "body-lg", "body-md", "label", "caption", "footnote", "code"] as const;
export const TONE = ["default", "subtle", "subtlest", "brand", "positive", "warning", "negative", "info"] as const;
export const ICON_SIZE = ["sm", "md", "lg", "xl"] as const;
export const ALIGN_TEXT = ["start", "center", "end"] as const;

export type Space = (typeof SPACE)[number];
export type Gap = (typeof GAP)[number];
export type Padding = (typeof PADDING)[number];
export type SurfaceName = (typeof SURFACE)[number] | "popover";
export type Radius = (typeof RADIUS)[number];
export type TextStyle = (typeof TEXT_STYLE)[number];
export type Tone = (typeof TONE)[number];

/**
 * Text tones that pass WCAG 2.2 on each fill (the token file's measured `pairs`). A tone that is not listed
 * falls back to `default` when drawn, so an agent cannot put unreadable text on a fill.
 */
export const TONES_ON_SURFACE: Record<SurfaceName, readonly Tone[]> = {
  none: TONE,
  "surface-1": TONE,
  "surface-2": ["default", "subtle", "subtlest", "brand", "negative"],
  "surface-3": ["default", "subtle", "subtlest"],
  popover: ["default", "subtle", "subtlest"],
  neutral: ["default", "subtle"],
  brand: ["default"],
  positive: ["default", "positive"],
  warning: ["default", "warning"],
  negative: ["default", "negative"],
  info: ["default", "info"],
};

/** The tone actually drawn: the asked tone when it is readable on the fill, otherwise `default`. */
export function readableTone(surface: SurfaceName, tone: unknown): Tone {
  const t = (TONE as readonly unknown[]).includes(tone) ? (tone as Tone) : "default";
  return TONES_ON_SURFACE[surface].includes(t) ? t : "default";
}

/** Basic catalog Text variants → Kit text styles and heading levels (the surface's top heading is level 2). */
export const BASIC_TEXT_VARIANT: Record<string, { style: TextStyle; level?: number }> = {
  h1: { style: "heading-lg", level: 2 },
  h2: { style: "heading-md", level: 3 },
  h3: { style: "heading-sm", level: 4 },
  h4: { style: "label", level: 5 },
  h5: { style: "label", level: 6 },
  caption: { style: "caption" },
  body: { style: "body-md" },
};
export const HEADING_LEVEL: Partial<Record<TextStyle, number>> = { display: 1, "display-sm": 1, "heading-lg": 2, "heading-md": 3, "heading-sm": 4 };
