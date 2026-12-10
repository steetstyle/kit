import * as TabsPrimitive from "@rn-primitives/tabs";
import { cssInterop } from "react-native-css-interop";
import * as React from "react";
import { cn, focusRing } from "../lib/utils";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(TabsPrimitive.Root, { className: { target: "style" } });
cssInterop(TabsPrimitive.List, { className: { target: "style" } });
cssInterop(TabsPrimitive.Trigger, { className: { target: "style" } });

export const Tabs = ({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) => (
  <TabsPrimitive.Root className={cn("gap-3", className)} {...props} />
);

type TabsVariant = "pill" | "line";
const TabsVariantContext = React.createContext<TabsVariant>("pill");

/** `pill` (default): segmented control on a tinted track. `line`: text tabs with an underline under the selected one (page tabs). */
export function TabsList({ className, variant = "pill", ...props }: React.ComponentProps<typeof TabsPrimitive.List> & { variant?: TabsVariant }) {
  return (
    <TabsVariantContext.Provider value={variant}>
      <TabsPrimitive.List
        className={cn(
          "flex-row items-center self-start",
          variant === "pill" ? "h-control-md gap-1 rounded-lg bg-surface-3 p-1" : "h-control-sm gap-0.5",
          className,
        )}
        {...props}
      />
    </TabsVariantContext.Provider>
  );
}

export function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { value } = TabsPrimitive.useRootContext();
  const active = value === props.value;
  const variant = React.useContext(TabsVariantContext);
  const line = variant === "line";
  return (
    <TextClassContext.Provider value={cn("text-label", active || line ? "text-on-surface" : "text-on-surface-subtle", props.disabled && "text-on-disabled")}>
      <TabsPrimitive.Trigger
        className={cn(
          "h-full flex-row items-center justify-center gap-1.5 px-3",
          focusRing,
          line
            ? cn("rounded-t-md border-b-2 web:hover:bg-overlay-hover", active ? "border-line-selected" : "border-transparent")
            : cn("flex-1 rounded-md", active && "bg-surface-1 shadow-raised"),
          className,
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

export const TabsContent = TabsPrimitive.Content;
