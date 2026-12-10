import { Slot } from "@rn-primitives/slot";
import * as React from "react";
import { Text as RNText } from "react-native";
import { type FontRole, useFontFamily, useTextWeight } from "../lib/fonts";
import { cn } from "../lib/utils";

/** Parents (Button, Badge …) set the text style of the Text inside them; React Native has no inherited colour. */
export const TextClassContext = React.createContext<string | undefined>(undefined);

const VARIANTS = {
  display: "text-display",
  h1: "text-heading-lg",
  h2: "text-heading-md",
  h3: "text-heading-sm",
  body: "text-body-md",
  lead: "text-body-lg text-on-surface-subtle",
  label: "text-label",
  caption: "text-caption text-on-surface-subtlest",
  code: "text-code font-mono",
} as const;

export type TextVariant = keyof typeof VARIANTS;

export interface TextProps extends React.ComponentProps<typeof RNText> {
  variant?: TextVariant;
  asChild?: boolean;
}

function fontRoleFor(classes: string, heading: boolean): FontRole {
  if (/\bfont-mono\b/.test(classes)) return "mono";
  if (heading || /\bfont-heading\b/.test(classes)) return "heading";
  if (/\bfont-sans\b/.test(classes)) return "sans";
  return /\btext-reading\b/.test(classes) ? "reading" : "sans";
}

export function Text({ className, variant = "body", asChild = false, style, ...props }: TextProps) {
  const fromParent = React.useContext(TextClassContext);
  const Comp = asChild ? Slot : RNText;
  const heading = variant === "display" || variant.startsWith("h");
  const classes = cn("text-on-surface", VARIANTS[variant], fromParent, className);
  // The theme's font (NativeWind has no per-theme font family): headings and font-heading → heading, code / font-mono → mono,
  // text-reading → reading (unless font-sans asks for the interface font), the rest → sans.
  const family = useFontFamily(fontRoleFor(classes, heading));
  // The theme's weight for the text style (NativeWind bakes the default weight into text-<style>).
  const fontWeight = useTextWeight(classes) as "400" | undefined;
  const themed = family || fontWeight ? { ...(family ? { fontFamily: family } : null), ...(fontWeight ? { fontWeight } : null) } : undefined;
  return <Comp role={heading ? "heading" : undefined} className={classes} style={themed ? [themed, style] : style} {...props} />;
}
