"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { Toggle as TogglePrimitive } from "radix-ui";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

export const toggleVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-label text-on-surface-subtle transition-colors",
    focusRing,
    "hover:bg-overlay-hover hover:text-on-surface active:bg-overlay-pressed",
    "data-[state=on]:bg-selected data-[state=on]:text-on-surface",
    "disabled:pointer-events-none disabled:text-on-disabled",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-md",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-line-control bg-transparent disabled:border-line-disabled",
      },
      size: {
        sm: "h-control-sm min-w-control-sm px-2",
        md: "h-control-md min-w-control-md px-2.5",
        lg: "h-control-lg min-w-control-lg px-3",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

/** A two-state button (Kalın / İtalik). Icon-only toggles need an aria-label. */
export function Toggle({ className, variant, size, ...props }: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants({ variant, size }), className)} {...props} />;
}
