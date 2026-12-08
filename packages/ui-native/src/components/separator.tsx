import * as SeparatorPrimitive from "@rn-primitives/separator";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { cn } from "../lib/utils";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(SeparatorPrimitive.Root, { className: { target: "style" } });

export function Separator({ className, orientation = "horizontal", decorative = true, ...props }: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      className={cn("shrink-0 border-line", orientation === "horizontal" ? "w-full border-t" : "h-full border-l", className)}
      {...props}
    />
  );
}
