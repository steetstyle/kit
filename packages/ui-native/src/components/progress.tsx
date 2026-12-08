import * as ProgressPrimitive from "@rn-primitives/progress";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(ProgressPrimitive.Root, { className: { target: "style" } });

export function Progress({ className, value, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root value={value} className={cn("relative h-2 w-full overflow-hidden rounded-full bg-neutral-mark", className)} {...props}>
      <ProgressPrimitive.Indicator asChild>
        <View className="h-full bg-brand-mark" style={{ width: `${Math.max(0, Math.min(100, value ?? 0))}%` }} />
      </ProgressPrimitive.Indicator>
    </ProgressPrimitive.Root>
  );
}
