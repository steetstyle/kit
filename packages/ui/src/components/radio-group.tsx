"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

export function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}

export function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "peer relative flex aspect-square size-check shrink-0 items-center justify-center rounded-full border border-line-control bg-surface-1 after:absolute after:-inset-1",
        focusRing,
        "data-[state=checked]:border-line-brand aria-invalid:border-line-negative",
        "disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-disabled",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-brand-mark" />
    </RadioGroupPrimitive.Item>
  );
}
