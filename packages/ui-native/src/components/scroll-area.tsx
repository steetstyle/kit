import type * as React from "react";
import { ScrollView } from "react-native";
import { cn } from "../lib/utils";

/**
 * A scroll container. The platform draws its own scroll indicators, so there is no ScrollBar here;
 * horizontal={true} scrolls sideways. Give it a height (or flex-1).
 */
export function ScrollArea({ className, horizontal, ...props }: React.ComponentProps<typeof ScrollView>) {
  // ScrollView grows by default; a sideways strip keeps the height of its content.
  return <ScrollView horizontal={horizontal} className={cn("relative", horizontal && "grow-0", className)} {...props} />;
}
