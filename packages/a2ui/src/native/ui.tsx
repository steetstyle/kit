// The native side of the shared Kit nodes (../react/shared.tsx): @kit/ui-native parts plus the few native-specific pieces.
import * as Kit from "@kit/ui-native";
import { Calendar, ChartContainer, Icon, Text, type ChartConfig } from "@kit/ui-native";
import { cn } from "@kit/ui-native/lib/utils";
import * as React from "react";
import { View, type ViewStyle } from "react-native";
import { createSharedNodes, KIT_UI_PARTS, type ChartFrameProps, type KitUi, type KitUiPart } from "../react/shared.tsx";
import { flexStyle, lucideIcon } from "./kit.tsx";

const parts = Object.fromEntries(KIT_UI_PARTS.map((k) => [k, (Kit as unknown as Record<string, unknown>)[k]])) as KitUi extends Record<KitUiPart, infer C> ? Record<KitUiPart, C> : never;

function Box(props: React.ComponentProps<typeof View>) {
  return <View {...props} />;
}

/** Keys drawn like web's kbd; read as one text ("Ctrl + K"). */
function Keys({ keys, style }: { keys: string[]; style?: unknown }) {
  return (
    <View accessible aria-label={keys.join(" + ")} className="flex-row items-center gap-1 self-start" style={style as ViewStyle}>
      {keys.map((k, i) => (
        <React.Fragment key={i}>
          {i ? <Text className="text-caption text-on-surface-subtle">+</Text> : null}
          <View className="h-5 min-w-5 items-center justify-center rounded-sm bg-surface-3 px-1">
            <Text className="font-mono text-caption text-on-surface-subtle">{k}</Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

/** Phones show no tips: the tip is already the button's accessible name. */
function Tip({ children }: { text: string; children: React.ReactElement }) {
  return children;
}

function DayPicker({ value, onChange, locale, label }: { value?: Date; onChange: (d: Date | undefined) => void; locale?: string; label: string }) {
  return <Calendar mode="single" selected={value} defaultMonth={value} onSelect={onChange} locale={locale} aria-label={label} className="self-start rounded-md border border-line" />;
}

/** The chart is one element for screen readers, named by its title, takeaway and numbers: "Ekim: Satış 237, …". */
function ChartFrame({ node, title, description, columns, rows, className, config, children }: ChartFrameProps) {
  const numbers = rows.map((r) => `${r[0]}: ${r.slice(1).map((v, i) => `${columns.length > 2 ? `${columns[i + 1]} ` : ""}${v}`).join(", ")}`).join("; ");
  const summary = [title, description, numbers].filter(Boolean).join(". ");
  return (
    <View style={flexStyle(node)} className="min-w-0 gap-2">
      <View className="gap-0.5" aria-hidden>
        <Text variant="label">{title}</Text>
        {description ? <Text className="text-caption text-on-surface-subtle">{description}</Text> : null}
      </View>
      <ChartContainer config={config as ChartConfig} aria-label={summary} className={className}>
        {children}
      </ChartContainer>
    </View>
  );
}

export const nativeUi: KitUi = {
  ...parts,
  platform: "native",
  Box,
  Txt: Text,
  icon: (name, className) => {
    const I = typeof name === "string" ? lucideIcon(name) : undefined;
    return I ? <Icon as={I} className={cn(className)} /> : null;
  },
  press: (fn) => ({ onPress: fn }),
  link: (fn) => ({ onPress: fn }),
  select: (fn) => ({ onPress: fn }),
  flexStyle: (node) => flexStyle(node),
  Kbd: Keys,
  Tip,
  DayPicker,
  ChartFrame,
};

export const nativeSharedNodes = createSharedNodes(nativeUi);
