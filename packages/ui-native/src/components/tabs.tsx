import * as TabsPrimitive from "@rn-primitives/tabs";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(TabsPrimitive.Root, { className: { target: "style" } });
cssInterop(TabsPrimitive.List, { className: { target: "style" } });
cssInterop(TabsPrimitive.Trigger, { className: { target: "style" } });

export const Tabs = ({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) => (
  <TabsPrimitive.Root className={cn("gap-3", className)} {...props} />
);

export function TabsList({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.List>) {
  return <TabsPrimitive.List className={cn("h-control-md flex-row items-center gap-1 self-start rounded-lg bg-surface-3 p-1", className)} {...props} />;
}

export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { value } = TabsPrimitive.useRootContext();
  const active = value === props.value;
  return (
    <TextClassContext.Provider value={cn("text-label font-medium", active ? "text-on-surface" : "text-on-surface-subtle", props.disabled && "text-on-disabled")}>
      <TabsPrimitive.Trigger
        className={cn("h-full flex-1 flex-row items-center justify-center gap-1.5 rounded-md px-3", focusRing, active && "bg-surface-1 shadow-raised", className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export const TabsContent = TabsPrimitive.Content;
