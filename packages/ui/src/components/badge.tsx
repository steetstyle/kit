import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn } from "../lib/utils";

export const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-2 py-0.5 text-caption font-medium [&>svg]:size-icon-sm",
  {
    variants: {
      tone: { neutral: "", brand: "", positive: "", warning: "", negative: "", info: "" },
      appearance: { soft: "", solid: "", outline: "border border-line bg-transparent text-on-surface" },
    },
    compoundVariants: [
      { appearance: "soft", tone: "neutral", className: "bg-neutral-subtle text-on-surface" },
      { appearance: "soft", tone: "brand", className: "bg-brand-subtle text-on-surface" },
      { appearance: "soft", tone: "positive", className: "bg-positive-subtle text-on-surface-positive" },
      { appearance: "soft", tone: "warning", className: "bg-warning-subtle text-on-surface-warning" },
      { appearance: "soft", tone: "negative", className: "bg-negative-subtle text-on-surface-negative" },
      { appearance: "soft", tone: "info", className: "bg-info-subtle text-on-surface-info" },
      { appearance: "solid", tone: "neutral", className: "bg-inverse text-on-inverse" },
      { appearance: "solid", tone: "brand", className: "bg-brand text-on-brand" },
      { appearance: "solid", tone: "positive", className: "bg-positive text-on-positive" },
      { appearance: "solid", tone: "warning", className: "bg-warning text-on-warning" },
      { appearance: "solid", tone: "negative", className: "bg-negative text-on-negative" },
      { appearance: "solid", tone: "info", className: "bg-info text-on-info" },
    ],
    defaultVariants: { tone: "neutral", appearance: "soft" },
  },
);

export interface BadgeProps extends React.ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  asChild?: boolean;
}

export function Badge({ className, tone, appearance, asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp data-slot="badge" className={cn(badgeVariants({ tone, appearance }), className)} {...props} />;
}
