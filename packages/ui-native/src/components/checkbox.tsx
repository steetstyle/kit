import * as CheckboxPrimitive from "@rn-primitives/checkbox";
import { CheckIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";
import { Icon } from "./icon";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(CheckboxPrimitive.Root, { className: { target: "style" } });
cssInterop(CheckboxPrimitive.Indicator, { className: { target: "style" } });

export function Checkbox({ className, checked, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      checked={checked}
      // 24px hit area around the box (WCAG 2.5.8).
      hitSlop={4}
      className={cn(
        "size-check shrink-0 items-center justify-center rounded-sm border border-line-control bg-surface-1",
        focusRing,
        checked && "border-line-brand bg-brand",
        props.disabled && "border-line-disabled bg-disabled",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="items-center justify-center">
        <Icon as={CheckIcon} strokeWidth={3} className="size-icon-sm text-on-brand" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
