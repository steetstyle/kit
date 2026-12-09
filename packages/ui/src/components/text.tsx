import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "../lib/utils";

const VARIANTS = {
  display: "text-display",
  h1: "text-heading-lg",
  h2: "text-heading-md",
  h3: "text-heading-sm",
  body: "text-body-md",
  lead: "text-body-lg text-on-surface-subtle",
  label: "text-label",
  caption: "text-caption text-on-surface-subtlest",
  code: "rounded-sm bg-surface-3 px-1 text-code",
} as const;

export type TextVariant = keyof typeof VARIANTS;

const ELEMENTS: Record<TextVariant, React.ElementType> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  body: "p",
  lead: "p",
  label: "span",
  caption: "span",
  code: "code",
};

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  /** Render the child element (a heading of another level, a link) with this style. */
  asChild?: boolean;
}

/**
 * The type scale as one component, the same on native (shadcn's "typography").
 * The element follows the variant (h1 → <h1>, body → <p>); use asChild to change it.
 */
export function Text({ className, variant = "body", asChild = false, ...props }: TextProps) {
  const Comp = asChild ? Slot.Root : ELEMENTS[variant];
  return <Comp data-slot="text" className={cn("text-on-surface", VARIANTS[variant], className)} {...props} />;
}
