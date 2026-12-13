import * as AccordionPrimitive from "@rn-primitives/accordion";
import { ChevronDownIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { Platform, View } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Icon } from "./icon";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(AccordionPrimitive.Root, { className: { target: "style" } });
cssInterop(AccordionPrimitive.Item, { className: { target: "style" } });
cssInterop(AccordionPrimitive.Header, { className: { target: "style" } });
cssInterop(AccordionPrimitive.Trigger, { className: { target: "style" } });
// On web the content is a Radix DOM element that sets CSS variables in style; it takes className as is.
if (Platform.OS !== "web") cssInterop(AccordionPrimitive.Content, { className: { target: "style" } });

export const Accordion = AccordionPrimitive.Root;

export function AccordionItem({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item className={cn("border-b border-line", className)} {...props} />;
}

export function AccordionTrigger({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  const { value: open, disabled: rootDisabled } = AccordionPrimitive.useRootContext();
  const { value, disabled: itemDisabled } = AccordionPrimitive.useItemContext();
  // Disabled may be set on the root, the item or the trigger, as in the primitive.
  const disabled = props.disabled || rootDisabled || itemDisabled;
  const isOpen = Array.isArray(open) ? open.includes(value) : open === value;
  return (
    <TextClassContext.Provider value={cn("text-label text-on-surface", disabled && "text-on-disabled")}>
      <AccordionPrimitive.Header className="flex-row">
        <AccordionPrimitive.Trigger
          className={cn("min-h-menu-item flex-1 flex-row items-center justify-between gap-4 rounded-sm py-3", focusRing, className)}
          {...props}
        >
          {(state) => (
            <>
              {typeof children === "function" ? children(state) : children}
              {/* Always set a rotate class: NativeWind cannot add a CSS variable after the first render. */}
              <View className={isOpen ? "rotate-180" : "rotate-0"}>
                <Icon as={ChevronDownIcon} className="text-on-surface-subtle" />
              </View>
            </>
          )}
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
    </TextClassContext.Provider>
  );
}

export function AccordionContent({ className, children, ...props }: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <TextClassContext.Provider value="text-body-md text-on-surface-subtle">
      <AccordionPrimitive.Content className="overflow-hidden" {...props}>
        <View className={cn("pb-4", className)}>{children}</View>
      </AccordionPrimitive.Content>
    </TextClassContext.Provider>
  );
}
