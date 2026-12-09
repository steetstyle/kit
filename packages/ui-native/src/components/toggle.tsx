import * as TogglePrimitive from "@rn-primitives/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { useControllable } from "../lib/use-controllable";
import { cn, focusRing } from "../lib/utils";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(TogglePrimitive.Root, { className: { target: "style" } });

export const toggleVariants = cva(cn("flex-row items-center justify-center gap-2 rounded-md", focusRing, "active:bg-overlay-pressed web:hover:bg-overlay-hover"), {
  variants: {
    variant: {
      default: "bg-transparent",
      outline: "border border-line-control bg-transparent",
    },
    size: {
      sm: "h-control-sm min-w-control-sm px-2",
      md: "h-control-md min-w-control-md px-2.5",
      lg: "h-control-lg min-w-control-lg px-3",
    },
  },
  defaultVariants: { variant: "default", size: "md" },
});

export interface ToggleProps
  extends Omit<React.ComponentProps<typeof TogglePrimitive.Root>, "pressed" | "onPressedChange">,
    VariantProps<typeof toggleVariants> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

/** A two-state button (Kalın / İtalik). Put an <Icon> or <Text> inside; icon-only toggles need an aria-label. */
export function Toggle({ className, variant, size, pressed, defaultPressed = false, onPressedChange, ...props }: ToggleProps) {
  const [on, setOn] = useControllable(pressed, defaultPressed, onPressedChange);
  return (
    <TextClassContext.Provider value={cn("text-label font-medium", on ? "text-on-surface" : "text-on-surface-subtle", props.disabled && "text-on-disabled")}>
      <TogglePrimitive.Root
        pressed={on}
        onPressedChange={setOn}
        className={cn(toggleVariants({ variant, size }), on && "bg-selected", props.disabled && variant === "outline" && "border-line-disabled", className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}
