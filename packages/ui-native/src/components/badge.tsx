import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";
import { TextClassContext } from "./text";

const TONES = { neutral: "", brand: "", positive: "", warning: "", negative: "", info: "" };

export const badgeVariants = cva("flex-row items-center gap-1 self-start rounded-sm px-2 py-0.5", {
  variants: { tone: TONES, appearance: { soft: "", solid: "", outline: "border border-line bg-transparent" } },
  compoundVariants: [
    { appearance: "soft", tone: "neutral", className: "bg-neutral-subtle" },
    { appearance: "soft", tone: "brand", className: "bg-brand-subtle" },
    { appearance: "soft", tone: "positive", className: "bg-positive-subtle" },
    { appearance: "soft", tone: "warning", className: "bg-warning-subtle" },
    { appearance: "soft", tone: "negative", className: "bg-negative-subtle" },
    { appearance: "soft", tone: "info", className: "bg-info-subtle" },
    { appearance: "solid", tone: "neutral", className: "bg-inverse" },
    { appearance: "solid", tone: "brand", className: "bg-brand" },
    { appearance: "solid", tone: "positive", className: "bg-positive" },
    { appearance: "solid", tone: "warning", className: "bg-warning" },
    { appearance: "solid", tone: "negative", className: "bg-negative" },
    { appearance: "solid", tone: "info", className: "bg-info" },
  ],
  defaultVariants: { tone: "neutral", appearance: "soft" },
});

export const badgeTextVariants = cva("text-caption font-medium", {
  variants: { tone: TONES, appearance: { soft: "", solid: "", outline: "text-on-surface" } },
  compoundVariants: [
    { appearance: "soft", tone: ["neutral", "brand"], className: "text-on-surface" },
    { appearance: "soft", tone: "positive", className: "text-on-surface-positive" },
    { appearance: "soft", tone: "warning", className: "text-on-surface-warning" },
    { appearance: "soft", tone: "negative", className: "text-on-surface-negative" },
    { appearance: "soft", tone: "info", className: "text-on-surface-info" },
    { appearance: "solid", tone: "neutral", className: "text-on-inverse" },
    { appearance: "solid", tone: "brand", className: "text-on-brand" },
    { appearance: "solid", tone: "positive", className: "text-on-positive" },
    { appearance: "solid", tone: "warning", className: "text-on-warning" },
    { appearance: "solid", tone: "negative", className: "text-on-negative" },
    { appearance: "solid", tone: "info", className: "text-on-info" },
  ],
  defaultVariants: { tone: "neutral", appearance: "soft" },
});

export interface BadgeProps extends React.ComponentProps<typeof View>, VariantProps<typeof badgeVariants> {}

/** Same tones and appearances as the web Badge; put a <Text> inside. */
export function Badge({ className, tone, appearance, ...props }: BadgeProps) {
  return (
    <TextClassContext.Provider value={badgeTextVariants({ tone, appearance })}>
      <View className={cn(badgeVariants({ tone, appearance }), className)} {...props} />
    </TextClassContext.Provider>
  );
}
