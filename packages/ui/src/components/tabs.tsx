"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import * as React from "react";
import { cn, focusRing } from "../lib/utils";

type TabsVariant = "pill" | "line";
const TabsVariantContext = React.createContext<TabsVariant>("pill");

export function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex flex-col gap-3", className)} {...props} />;
}

/** `pill` (default): segmented control on a tinted track. `line`: text tabs with an underline under the selected one (page tabs). */
export function TabsList({ className, variant = "pill", ...props }: React.ComponentProps<typeof TabsPrimitive.List> & { variant?: TabsVariant }) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={variant}
        className={cn(
          "inline-flex w-fit items-center text-on-surface-subtle",
          variant === "pill" ? "h-control-md gap-1 rounded-lg bg-surface-3 p-1" : "h-control-sm gap-0.5",
          className,
        )}
        {...props}
      />
    </TabsVariantContext.Provider>
  );
}

export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = React.useContext(TabsVariantContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-full items-center justify-center gap-1.5 whitespace-nowrap px-3 text-label transition-colors",
        focusRing,
        "disabled:pointer-events-none disabled:text-on-disabled [&_svg]:size-icon-md",
        variant === "pill"
          ? "flex-1 rounded-md text-on-surface-subtle hover:text-on-surface data-[state=active]:bg-surface-1 data-[state=active]:text-on-surface data-[state=active]:shadow-raised"
          : "rounded-t-md border-b-2 border-transparent text-on-surface hover:bg-overlay-hover data-[state=active]:border-line-selected",
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("flex-1 outline-none", className)} {...props} />;
}
