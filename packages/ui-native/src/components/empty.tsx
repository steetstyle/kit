import type * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";
import { Text, TextClassContext } from "./text";

/** An empty state: what is missing and the one action that fills it ("Henüz sipariş yok" + "Sipariş oluştur"). */
export function Empty({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("min-w-0 flex-1 items-center justify-center gap-stack-form rounded-lg p-inset-card", className)} {...props} />;
}

export function EmptyHeader({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("max-w-sm items-center gap-2", className)} {...props} />;
}

/** An icon in a soft circle; decorative, so it is hidden from screen readers. Put an <Icon> inside. */
export function EmptyMedia({ className, ...props }: React.ComponentProps<typeof View>) {
  return (
    <TextClassContext.Provider value="size-icon-xl text-on-surface-subtle">
      <View aria-hidden className={cn("mb-2 size-control-xl items-center justify-center rounded-full bg-neutral-subtle", className)} {...props} />
    </TextClassContext.Provider>
  );
}

export function EmptyTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text variant="h3" className={cn("text-center", className)} {...props} />;
}

export function EmptyDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("text-center text-on-surface-subtle", className)} {...props} />;
}

export function EmptyContent({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("w-full max-w-sm items-center gap-2", className)} {...props} />;
}
