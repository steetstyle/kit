import type * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";

export function Skeleton({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View aria-hidden className={cn("animate-pulse rounded-md bg-surface-3", className)} {...props} />;
}
