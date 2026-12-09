import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { Pressable, View } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Text, TextClassContext } from "./text";

export const itemVariants = cva("w-full flex-row items-center gap-3 rounded-md", {
  variants: {
    variant: {
      default: "",
      outline: "border border-line",
      muted: "bg-surface-2",
    },
    size: {
      sm: "min-h-menu-item gap-2.5 px-3 py-2",
      md: "min-h-table-row px-inset-control py-3",
    },
  },
  defaultVariants: { variant: "default", size: "md" },
});

/**
 * A list row: media, title + description, actions. With onPress the whole row is pressable
 * (the web Item's asChild link); keep buttons in ItemActions then.
 */
export function Item({ className, variant, size, onPress, ...props }: React.ComponentProps<typeof Pressable> & VariantProps<typeof itemVariants>) {
  const classes = cn(itemVariants({ variant, size }), onPress && ["active:bg-overlay-pressed web:hover:bg-overlay-hover", focusRing], className);
  return (
    <TextClassContext.Provider value="text-on-surface">
      {onPress ? <Pressable role="button" onPress={onPress} className={classes} {...props} /> : <View className={classes} {...(props as React.ComponentProps<typeof View>)} />}
    </TextClassContext.Provider>
  );
}

export function ItemMedia({ className, ...props }: React.ComponentProps<typeof View>) {
  return (
    <TextClassContext.Provider value="size-icon-lg text-on-surface-subtle">
      <View className={cn("shrink-0 items-center justify-center", className)} {...props} />
    </TextClassContext.Provider>
  );
}

export function ItemContent({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("min-w-0 flex-1 gap-0.5", className)} {...props} />;
}

export function ItemTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text variant="label" numberOfLines={1} className={className} {...props} />;
}

export function ItemDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text numberOfLines={2} className={cn("text-on-surface-subtle", className)} {...props} />;
}

export function ItemActions({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("shrink-0 flex-row items-center gap-2", className)} {...props} />;
}
