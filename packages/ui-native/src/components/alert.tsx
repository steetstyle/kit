import { AlertTriangleIcon, CheckCircle2Icon, InfoIcon, type LucideIcon, XCircleIcon } from "lucide-react-native";
import type * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

type Tone = "neutral" | "info" | "positive" | "warning" | "negative";

const BOX: Record<Tone, string> = {
  neutral: "border border-line bg-surface-1",
  info: "bg-info-subtle",
  positive: "bg-positive-subtle",
  warning: "bg-warning-subtle",
  negative: "bg-negative-subtle",
};
const ICON: Record<Tone, [LucideIcon, string]> = {
  neutral: [InfoIcon, "text-on-surface-subtle"],
  info: [InfoIcon, "text-on-surface-info"],
  positive: [CheckCircle2Icon, "text-on-surface-positive"],
  warning: [AlertTriangleIcon, "text-on-surface-warning"],
  negative: [XCircleIcon, "text-on-surface-negative"],
};

export interface AlertProps extends React.ComponentProps<typeof View> {
  tone?: Tone;
  icon?: LucideIcon | null;
  action?: React.ReactNode;
}

export function Alert({ tone = "neutral", icon, action, className, children, ...props }: AlertProps) {
  const [DefaultIcon, iconColor] = ICON[tone];
  const TheIcon = icon === undefined ? DefaultIcon : icon;
  return (
    <TextClassContext.Provider value="text-on-surface">
      <View
        role={tone === "negative" || tone === "warning" ? "alert" : undefined}
        className={cn("w-full flex-row gap-3 rounded-lg p-4", BOX[tone], className)}
        {...props}
      >
        {TheIcon ? <Icon as={TheIcon} className={cn("size-icon-lg", iconColor)} /> : null}
        <View className="min-w-0 flex-1 gap-1">{children}</View>
        {action ? <View className="shrink-0 flex-row gap-2">{action}</View> : null}
      </View>
    </TextClassContext.Provider>
  );
}

export function AlertTitle(props: React.ComponentProps<typeof Text>) {
  return <Text variant="label" {...props} />;
}

export function AlertDescription(props: React.ComponentProps<typeof Text>) {
  return <Text {...props} />;
}
