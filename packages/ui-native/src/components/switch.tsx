import * as SwitchPrimitive from "@rn-primitives/switch";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
// Imported from react-native-css-interop itself: the nativewind copy has its own registry in pnpm.
cssInterop(SwitchPrimitive.Root, { className: { target: "style" } });
cssInterop(SwitchPrimitive.Thumb, { className: { target: "style" } });

/** The thumb moves by justify-content, so no measured translate is needed on native. */
export function Switch({ className, checked, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      checked={checked}
      className={cn(
        "h-switch-h w-switch-w shrink-0 flex-row items-center rounded-full border-2 border-transparent",
        focusRing,
        checked ? "justify-end bg-brand-mark" : "justify-start bg-neutral-mark",
        props.disabled && "bg-disabled",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="size-switch-thumb rounded-full bg-surface-1 shadow-raised" />
    </SwitchPrimitive.Root>
  );
}
