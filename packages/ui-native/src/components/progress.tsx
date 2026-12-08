import * as ProgressPrimitive from "@rn-primitives/progress";
import type * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";

export function Progress({ className, value, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root value={value} className={cn("relative h-2 w-full overflow-hidden rounded-full bg-neutral-mark", className)} {...props}>
      <ProgressPrimitive.Indicator asChild>
        <View className="h-full bg-brand-mark" style={{ width: `${Math.max(0, Math.min(100, value ?? 0))}%` }} />
      </ProgressPrimitive.Indicator>
    </ProgressPrimitive.Root>
  );
}
