import * as LabelPrimitive from "@rn-primitives/label";
import type * as React from "react";
import { cn } from "../lib/utils";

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
      <LabelPrimitive.Text className={cn("text-label font-medium text-on-surface", disabled && "text-on-disabled", className)} {...props} />
    </LabelPrimitive.Root>
  );
}
