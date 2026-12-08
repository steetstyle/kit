"use client";

import { CheckIcon, MinusIcon } from "lucide-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

export function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // 16px box with an invisible 24px hit area (WCAG 2.5.8).
        "peer group relative size-check shrink-0 rounded-sm border border-line-control bg-surface-1 transition-colors after:absolute after:-inset-1",
        focusRing,
        "data-[state=checked]:border-line-brand data-[state=checked]:bg-brand data-[state=checked]:text-on-brand",
        "data-[state=indeterminate]:border-line-brand data-[state=indeterminate]:bg-brand data-[state=indeterminate]:text-on-brand",
        "aria-invalid:border-line-negative",
        "disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-disabled disabled:text-on-disabled",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="flex items-center justify-center">
        <CheckIcon className="size-icon-sm group-data-[state=indeterminate]:hidden" strokeWidth={3} />
        <MinusIcon className="hidden size-icon-sm group-data-[state=indeterminate]:block" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
