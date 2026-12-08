"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer inline-flex h-switch-h w-switch-w shrink-0 items-center rounded-full border-2 border-transparent transition-colors",
        focusRing,
        "data-[state=checked]:bg-brand-mark data-[state=unchecked]:bg-neutral-mark",
        "disabled:cursor-not-allowed disabled:bg-disabled",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-switch-thumb rounded-full bg-surface-1 shadow-raised transition-transform data-[state=checked]:translate-x-switch-travel data-[state=unchecked]:translate-x-0"
      />
    </SwitchPrimitive.Root>
  );
}
