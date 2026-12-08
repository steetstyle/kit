import { Slot } from "@rn-primitives/slot";
import * as React from "react";
import { Text as RNText } from "react-native";
import { cn } from "../lib/utils";

/** Parents (Button, Badge …) set the text style of the Text inside them; React Native has no inherited colour. */
export const TextClassContext = React.createContext<string | undefined>(undefined);

const VARIANTS = {
  display: "text-display font-bold",
  h1: "text-heading-lg font-semibold",
  h2: "text-heading-md font-semibold",
  h3: "text-heading-sm font-semibold",
  body: "text-body-md",
  lead: "text-body-lg text-on-surface-subtle",
  label: "text-label font-medium",
  caption: "text-caption text-on-surface-subtlest",
  code: "text-code font-mono",
} as const;

export type TextVariant = keyof typeof VARIANTS;

export interface TextProps extends React.ComponentProps<typeof RNText> {
  variant?: TextVariant;
  asChild?: boolean;
}

export function Text({ className, variant = "body", asChild = false, ...props }: TextProps) {
  const fromParent = React.useContext(TextClassContext);
  const Comp = asChild ? Slot : RNText;
  const role = variant === "display" || variant.startsWith("h") ? "heading" : undefined;
  return <Comp role={role} className={cn("text-on-surface", VARIANTS[variant], fromParent, className)} {...props} />;
}
