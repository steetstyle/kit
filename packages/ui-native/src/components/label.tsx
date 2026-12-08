import * as LabelPrimitive from "@rn-primitives/label";
import type * as React from "react";
import { cn } from "../lib/utils";
import { Text } from "./text";

/**
 * The primitive's Text ships precompiled, so NativeWind classes on it are dropped;
 * render our own Text (compiled with the app) inside its pressable Root instead.
 */
export function Label({
  className,
  onPress,
  onLongPress,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Text> & { disabled?: boolean }) {
  return (
    <LabelPrimitive.Root onPress={onPress} onLongPress={onLongPress} onPressIn={onPressIn} onPressOut={onPressOut} disabled={disabled}>
      <Text variant="label" className={cn("text-on-surface", disabled && "text-on-disabled", className)} {...props} />
    </LabelPrimitive.Root>
  );
}
