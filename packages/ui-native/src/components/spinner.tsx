import { cssInterop } from "nativewind";
import type * as React from "react";
import { ActivityIndicator } from "react-native";
import { cn } from "../lib/utils";

cssInterop(ActivityIndicator, { className: { target: "style", nativeStyleToProp: { color: true } } });

export function Spinner({ className, ...props }: React.ComponentProps<typeof ActivityIndicator> & { className?: string }) {
  return <ActivityIndicator accessibilityLabel="Loading" className={cn("text-on-surface-subtle", className)} {...props} />;
}
