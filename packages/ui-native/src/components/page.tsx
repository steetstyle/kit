import * as React from "react";
import { ScrollView, View } from "react-native";
import { cn } from "../lib/utils";
import { Text, TextClassContext } from "./text";

/**
 * The frame of a list or settings page inside an app shell: a 960 dp column with the title row, an optional
 * toolbar (tabs, search, filters) and sections. Scrolls on its own.
 */
export function Page({ className, contentContainerClassName, children, ...props }: React.ComponentProps<typeof ScrollView>) {
  return (
    <ScrollView className={cn("flex-1", className)} contentContainerClassName={cn("w-full self-center px-6 pt-8 pb-16", contentContainerClassName)} {...props}>
      <View style={{ maxWidth: 960, width: "100%", alignSelf: "center" }}>{children}</View>
    </ScrollView>
  );
}

export function PageHeader({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View role="banner" className={cn("min-h-8 flex-row items-center gap-2", className)} {...props} />;
}

export function PageTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text role="heading" aria-level={1} className={cn("font-heading text-heading-lg text-on-surface", className)} {...props} />;
}

/** Buttons at the end of the header or toolbar row (search, sort, "Yeni proje"). */
export function PageActions({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("ml-auto shrink-0 flex-row items-center gap-1", className)} {...props} />;
}

/** The row under the title: line tabs on the left, PageActions on the right. */
export function PageToolbar({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("mt-3 min-h-control-sm flex-row items-center gap-2", className)} {...props} />;
}

export function PageSection({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("mt-7 gap-3", className)} {...props} />;
}

export function PageSectionHeader({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("min-h-control-sm flex-row items-center gap-2", className)} {...props} />;
}

/** `variant="label"`: the small grey label used above tiles ("Yeni oluştur"). */
export function PageSectionTitle({ className, variant = "title", ...props }: Omit<React.ComponentProps<typeof Text>, "variant"> & { variant?: "title" | "label" }) {
  return (
    <TextClassContext.Provider value={undefined}>
      <Text
        role="heading"
        aria-level={2}
        className={cn(variant === "title" ? "text-message font-medium text-on-surface" : "text-caption text-on-surface-subtle", className)}
        {...props}
      />
    </TextClassContext.Provider>
  );
}
