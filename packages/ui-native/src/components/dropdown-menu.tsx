import * as MenuPrimitive from "@rn-primitives/dropdown-menu";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, CircleIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import type * as React from "react";
import { Platform, useWindowDimensions, View } from "react-native";
import { cn, SCREEN_INSETS } from "../lib/utils";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(MenuPrimitive.Content, { className: { target: "style" } });
cssInterop(MenuPrimitive.Item, { className: { target: "style" } });
cssInterop(MenuPrimitive.CheckboxItem, { className: { target: "style" } });
cssInterop(MenuPrimitive.Label, { className: { target: "style" } });
cssInterop(MenuPrimitive.Separator, { className: { target: "style" } });
cssInterop(MenuPrimitive.RadioItem, { className: { target: "style" } });
cssInterop(MenuPrimitive.SubTrigger, { className: { target: "style" } });
cssInterop(MenuPrimitive.SubContent, { className: { target: "style" } });

export const DropdownMenu = MenuPrimitive.Root;
export const DropdownMenuTrigger = MenuPrimitive.Trigger;
export const DropdownMenuGroup = MenuPrimitive.Group;
export const DropdownMenuSub = MenuPrimitive.Sub;
export const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup;

// On the web the overlay is a positioned layer in <body>: without a z-index it would sit under an open dialog (z-50).
const fullScreen = Platform.OS !== "web" ? { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 } : { zIndex: 50 };
// On the web the menu never runs past the window: Radix measures the room left and the menu scrolls inside it.
const fitWindow = Platform.OS === "web" ? ({ maxHeight: "var(--radix-dropdown-menu-content-available-height)", overflowY: "auto" } as object) : undefined;
const item = "relative min-h-menu-item flex-row items-center gap-2 rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover";

export function DropdownMenuContent({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Overlay style={fullScreen}>
        <TextClassContext.Provider value="text-body-md text-on-surface">
          <MenuPrimitive.Content insets={SCREEN_INSETS} className={cn("z-50 min-w-40 overflow-hidden rounded-md bg-surface-popover p-1 shadow-overlay native:border native:border-line", className)} style={fitWindow} {...props} />
        </TextClassContext.Provider>
      </MenuPrimitive.Overlay>
    </MenuPrimitive.Portal>
  );
}

export function DropdownMenuItem({ className, variant = "default", ...props }: React.ComponentProps<typeof MenuPrimitive.Item> & { variant?: "default" | "destructive" }) {
  return (
    <TextClassContext.Provider value={cn("text-body-md", variant === "destructive" ? "text-on-surface-negative" : "text-on-surface", props.disabled && "text-on-disabled")}>
      <MenuPrimitive.Item className={cn(item, variant === "destructive" && "active:bg-overlay-negative-pressed", className)} {...props} />
    </TextClassContext.Provider>
  );
}

export function DropdownMenuCheckboxItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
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

export function DropdownMenuLabel({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label className={cn("px-2 py-1.5 text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn("-mx-1 my-1 border-t border-line", className)} {...props} />;
}

export function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("ml-auto text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function DropdownMenuRadioItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <TextClassContext.Provider value="text-body-md text-on-surface">
      <MenuPrimitive.RadioItem className={cn(item, "pl-8", className)} {...props}>
        <View className="absolute left-2 size-icon-md items-center justify-center">
          <MenuPrimitive.ItemIndicator>
            <Icon as={CircleIcon} className="size-2 fill-current" />
          </MenuPrimitive.ItemIndicator>
        </View>
        {children as React.ReactNode}
      </MenuPrimitive.RadioItem>
    </TextClassContext.Provider>
  );
}

/**
 * Opens a nested menu. On phones the sub-menu unfolds under its trigger (the chevron turns down) instead of opening
 * to the side as on web, since there is no room beside the menu.
 */
/** Phones, and narrow web windows, open sub-menus inline under their row: there is no room beside the menu. */
function useInlineSub() {
  const { width } = useWindowDimensions();
  return Platform.OS !== "web" || width < 640;
}

export function DropdownMenuSubTrigger({ className, inset, children, onPress, ...props }: React.ComponentProps<typeof MenuPrimitive.SubTrigger> & { inset?: boolean }) {
  const { open, onOpenChange } = MenuPrimitive.useSubContext();
  const inline = useInlineSub();
  return (
    <TextClassContext.Provider value="text-body-md text-on-surface">
      <MenuPrimitive.SubTrigger
        className={cn(item, open && "bg-overlay-hover", inset && "pl-8", className)}
        onPress={(e) => {
          // The primitive only opens; inline, a second press closes again.
          if (inline && open) onOpenChange(false);
          onPress?.(e);
        }}
        {...props}
      >
        {children as React.ReactNode}
        <Icon as={inline && open ? ChevronDownIcon : ChevronRightIcon} className="ml-auto text-on-surface-subtle" />
      </MenuPrimitive.SubTrigger>
    </TextClassContext.Provider>
  );
}

const inlineSub = "ml-3 border-l border-line pl-1";

/** Inline under its row on phones and narrow windows; beside the menu on a wide web window, as in @kit/ui. */
export function DropdownMenuSubContent({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.SubContent>) {
  const { open } = MenuPrimitive.useSubContext();
  const inline = useInlineSub();
  if (Platform.OS === "web" && inline) {
    // The web primitive always floats the sub-menu in a portal; render the items in place instead.
    return open ? (
      <View role="group" className={cn(inlineSub, className)}>
        {children as React.ReactNode}
      </View>
    ) : null;
  }
  return (
    <TextClassContext.Provider value="text-body-md text-on-surface">
      <MenuPrimitive.SubContent className={cn(Platform.OS === "web" ? "z-50 min-w-40 rounded-md bg-surface-popover p-1 shadow-overlay" : inlineSub, className)} {...props}>
        {children}
      </MenuPrimitive.SubContent>
    </TextClassContext.Provider>
  );
}
