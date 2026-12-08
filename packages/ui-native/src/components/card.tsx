import type * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";
import { Text, TextClassContext } from "./text";

export function Card({ className, ...props }: React.ComponentProps<typeof View>) {
  return (
    <TextClassContext.Provider value="text-on-surface">
      <View className={cn("gap-stack-form rounded-lg border border-line bg-surface-1 py-inset-card", className)} {...props} />
    </TextClassContext.Provider>
  );
}

export function CardHeader({ className, action, children, ...props }: React.ComponentProps<typeof View> & { action?: React.ReactNode }) {
  return (
    <View className={cn("flex-row items-start gap-4 px-inset-card", className)} {...props}>
      <View className="min-w-0 flex-1 gap-1">{children}</View>
      {action ? <View className="shrink-0">{action}</View> : null}
    </View>
  );
}

export function CardTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text variant="h3" className={className} {...props} />;
}

export function CardDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("text-on-surface-subtle", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("px-inset-card", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("flex-row items-center gap-2 px-inset-card", className)} {...props} />;
}
