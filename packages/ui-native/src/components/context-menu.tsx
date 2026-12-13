import * as MenuPrimitive from "@rn-primitives/context-menu";
import { CheckIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { Platform, View } from "react-native";
import { cn, SCREEN_INSETS } from "../lib/utils";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(MenuPrimitive.Content, { className: { target: "style" } });
cssInterop(MenuPrimitive.Item, { className: { target: "style" } });
cssInterop(MenuPrimitive.CheckboxItem, { className: { target: "style" } });
cssInterop(MenuPrimitive.Label, { className: { target: "style" } });
cssInterop(MenuPrimitive.Separator, { className: { target: "style" } });

/** Menu that opens on right click (web) or long press (native) over its trigger area. Keep every action reachable elsewhere too. */
export const ContextMenu = MenuPrimitive.Root;
export const ContextMenuTrigger = MenuPrimitive.Trigger;
export const ContextMenuGroup = MenuPrimitive.Group;

// On the web the overlay is a positioned layer in <body>: without a z-index it would sit under an open dialog (z-50).
const fullScreen = Platform.OS !== "web" ? { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 } : { zIndex: 50 };
const item = "relative min-h-menu-item flex-row items-center gap-2 rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover";

export function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Overlay style={fullScreen}>
        <TextClassContext.Provider value="text-body-md text-on-surface">
          <MenuPrimitive.Content insets={SCREEN_INSETS} className={cn("z-50 min-w-40 overflow-hidden rounded-md bg-surface-popover p-1 shadow-overlay native:border native:border-line", className)} {...props} />
        </TextClassContext.Provider>
      </MenuPrimitive.Overlay>
    </MenuPrimitive.Portal>
  );
}

export function ContextMenuItem({ className, variant = "default", ...props }: React.ComponentProps<typeof MenuPrimitive.Item> & { variant?: "default" | "destructive" }) {
  return (
    <TextClassContext.Provider value={cn("text-body-md", variant === "destructive" ? "text-on-surface-negative" : "text-on-surface", props.disabled && "text-on-disabled")}>
      <MenuPrimitive.Item className={cn(item, variant === "destructive" && "active:bg-overlay-negative-pressed", className)} {...props} />
    </TextClassContext.Provider>
  );
}

export function ContextMenuCheckboxItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem className={cn(item, "pl-8", className)} {...props}>
      {(state) => (
        <>
          <View className="absolute left-2 size-icon-md items-center justify-center">
            <MenuPrimitive.ItemIndicator>
              <Icon as={CheckIcon} />
            </MenuPrimitive.ItemIndicator>
          </View>
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </MenuPrimitive.CheckboxItem>
  );
}

export function ContextMenuLabel({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label className={cn("px-2 py-1.5 text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn("-mx-1 my-1 border-t border-line", className)} {...props} />;
}

export function ContextMenuShortcut({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("ml-auto text-caption text-on-surface-subtlest", className)} {...props} />;
}
