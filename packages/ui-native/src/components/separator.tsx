import * as SeparatorPrimitive from "@rn-primitives/separator";
import type * as React from "react";
import { cn } from "../lib/utils";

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
