import * as AvatarPrimitive from "@rn-primitives/avatar";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { cn } from "../lib/utils";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(AvatarPrimitive.Root, { className: { target: "style" } });
cssInterop(AvatarPrimitive.Image, { className: { target: "style" } });
cssInterop(AvatarPrimitive.Fallback, { className: { target: "style" } });

const SIZES = { sm: "size-control-sm", md: "size-control-md", lg: "size-control-lg", xl: "size-control-xl" } as const;

export function Avatar({ className, size = "md", ...props }: React.ComponentProps<typeof AvatarPrimitive.Root> & { size?: keyof typeof SIZES }) {
  // Web draws a 1px ring outside the circle; NativeWind has no ring, so native draws the same line as a border.
  return <AvatarPrimitive.Root className={cn("relative shrink-0 overflow-hidden rounded-full border border-line", SIZES[size], className)} {...props} />;
}

export function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return <AvatarPrimitive.Image className={cn("aspect-square size-full", className)} {...props} />;
}

export function AvatarFallback({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <TextClassContext.Provider value="text-label text-on-surface">
      <AvatarPrimitive.Fallback className={cn("size-full flex-row items-center justify-center rounded-full bg-neutral-subtle", className)} {...props} />
    </TextClassContext.Provider>
  );
}
