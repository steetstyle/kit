import * as CheckboxPrimitive from "@rn-primitives/checkbox";
import { CheckIcon, MinusIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";
import { Icon } from "./icon";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(CheckboxPrimitive.Root, { className: { target: "style" } });
cssInterop(CheckboxPrimitive.Indicator, { className: { target: "style" } });

type CheckedState = boolean | "indeterminate";

export interface CheckboxProps extends Omit<React.ComponentProps<typeof CheckboxPrimitive.Root>, "checked" | "onCheckedChange"> {
  /** As on web: true, false or "indeterminate" (some of a group is checked). */
  checked: CheckedState;
  onCheckedChange: (checked: boolean) => void;
}

export function Checkbox({ className, checked, onCheckedChange, ...props }: CheckboxProps) {
  const mixed = checked === "indeterminate";
  return (
    <CheckboxPrimitive.Root
      // The primitive types checked as boolean; on web it hands it to Radix, which reads "indeterminate".
      checked={checked as boolean}
      // Pressing an indeterminate box checks it, as Radix does on web.
      onCheckedChange={(next) => onCheckedChange(mixed ? true : next)}
      aria-checked={mixed ? "mixed" : checked}
      accessibilityState={{ checked: mixed ? "mixed" : checked, disabled: props.disabled ?? false }}
      // 24px hit area around the box (WCAG 2.5.8).
      hitSlop={4}
      className={cn(
        "size-check shrink-0 items-center justify-center rounded-sm border border-line-control bg-surface-1",
        focusRing,
        checked !== false && "border-line-brand bg-brand",
        props.disabled && "border-line-disabled bg-disabled",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="items-center justify-center">
        <Icon as={mixed ? MinusIcon : CheckIcon} strokeWidth={3} className={cn("size-icon-sm", props.disabled ? "text-on-disabled" : "text-on-brand")} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
