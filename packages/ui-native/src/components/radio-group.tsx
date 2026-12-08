import * as RadioGroupPrimitive from "@rn-primitives/radio-group";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

export function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn("gap-3", className)} {...props} />;
}

export function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      hitSlop={4}
      className={cn(
        "aspect-square size-check shrink-0 items-center justify-center rounded-full border border-line-control bg-surface-1",
        focusRing,
        props.disabled && "border-line-disabled bg-disabled",
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-brand-mark" />
    </RadioGroupPrimitive.Item>
  );
}
