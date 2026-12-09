import { Slot } from "@rn-primitives/slot";
import { ChevronRightIcon, MoreHorizontalIcon } from "lucide-react-native";
import type * as React from "react";
import { Pressable, View } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

export function Breadcrumb({ "aria-label": label = "Breadcrumb", ...props }: React.ComponentProps<typeof View>) {
  return <View role="navigation" aria-label={label} {...props} />;
}

export function BreadcrumbList({ className, ...props }: React.ComponentProps<typeof View>) {
  return (
    <TextClassContext.Provider value="text-body-md text-on-surface-subtle">
      <View role="list" className={cn("flex-row flex-wrap items-center gap-1.5", className)} {...props} />
    </TextClassContext.Provider>
  );
}

export function BreadcrumbItem({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View role="listitem" className={cn("flex-row items-center gap-1.5", className)} {...props} />;
}

/** A link to a parent page: pass onPress (or asChild with a router Link). Put <Text> inside. */
export function BreadcrumbLink({ className, asChild = false, ...props }: React.ComponentProps<typeof Pressable> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : Pressable;
  return <Comp role="link" hitSlop={8} className={cn("rounded-sm web:hover:underline", focusRing, className)} {...props} />;
}

/** The current page: not a link. */
export function BreadcrumbPage({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text aria-current="page" className={cn("text-body-md text-on-surface", className)} {...props} />;
}

export function BreadcrumbSeparator({ className, children, ...props }: React.ComponentProps<typeof View>) {
  return (
    <View aria-hidden className={className} {...props}>
      {children ?? <Icon as={ChevronRightIcon} className="size-icon-sm text-on-surface-subtle" />}
    </View>
  );
}

/** Stands for collapsed items; give it a label in the page's language. */
export function BreadcrumbEllipsis({ className, label = "More", ...props }: React.ComponentProps<typeof View> & { label?: string }) {
  return (
    <View aria-label={label} className={cn("size-control-xs items-center justify-center", className)} {...props}>
      <Icon as={MoreHorizontalIcon} className="text-on-surface-subtle" />
    </View>
  );
}
