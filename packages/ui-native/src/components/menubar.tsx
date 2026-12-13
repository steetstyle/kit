import * as MenuPrimitive from "@rn-primitives/menubar";
import { CheckIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import * as React from "react";
import { Platform, View } from "react-native";
import { cn, SCREEN_INSETS } from "../lib/utils";
import { useControllable } from "../lib/use-controllable";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(MenuPrimitive.Root, { className: { target: "style" } });
cssInterop(MenuPrimitive.Trigger, { className: { target: "style" } });
cssInterop(MenuPrimitive.Content, { className: { target: "style" } });
cssInterop(MenuPrimitive.Item, { className: { target: "style" } });
cssInterop(MenuPrimitive.CheckboxItem, { className: { target: "style" } });
cssInterop(MenuPrimitive.Label, { className: { target: "style" } });
cssInterop(MenuPrimitive.Separator, { className: { target: "style" } });

export interface MenubarProps extends Omit<React.ComponentProps<typeof MenuPrimitive.Root>, "value" | "onValueChange"> {
  /** Value of the open menu (the `value` of its MenubarMenu); leave out to let Menubar keep it. */
  value?: string;
  onValueChange?: (value: string | undefined) => void;
}

/** Row of menus (File, Edit, View …). Each MenubarMenu needs a `value`. For desktop-style apps and tablets. */
export function Menubar({ className, value, onValueChange, ...props }: MenubarProps) {
  const [open, setOpen] = useControllable<string | undefined>(value, undefined, onValueChange);
  return (
    <MenuPrimitive.Root
      value={open}
      onValueChange={setOpen}
      className={cn("h-control-md flex-row items-center gap-1 rounded-md border border-line bg-surface-1 p-1", className)}
      {...props}
    />
  );
}

export const MenubarMenu = MenuPrimitive.Menu;
export const MenubarGroup = MenuPrimitive.Group;

// On the web the overlay is a positioned layer in <body>: without a z-index it would sit under an open dialog (z-50).
const fullScreen = Platform.OS !== "web" ? { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 } : { zIndex: 50 };
const item = "relative min-h-menu-item flex-row items-center gap-2 rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover";

export function MenubarTrigger({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.Trigger>) {
  return (
    <TextClassContext.Provider value="text-label text-on-surface">
      <MenuPrimitive.Trigger
        className={cn("min-h-control-xs items-center justify-center rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover", className)}
        {...props}
      >
        {children}
      </MenuPrimitive.Trigger>
    </TextClassContext.Provider>
  );
}

export function MenubarContent({ className, align = "start", ...props }: React.ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Overlay style={fullScreen}>
        <TextClassContext.Provider value="text-body-md text-on-surface">
          <MenuPrimitive.Content insets={SCREEN_INSETS} align={align} className={cn("z-50 min-w-48 overflow-hidden rounded-md bg-surface-popover p-1 shadow-overlay native:border native:border-line", className)} {...props} />
        </TextClassContext.Provider>
      </MenuPrimitive.Overlay>
    </MenuPrimitive.Portal>
  );
}

export function MenubarItem({ className, variant = "default", ...props }: React.ComponentProps<typeof MenuPrimitive.Item> & { variant?: "default" | "destructive" }) {
  return (
    <TextClassContext.Provider value={cn("text-body-md", variant === "destructive" ? "text-on-surface-negative" : "text-on-surface", props.disabled && "text-on-disabled")}>
      <MenuPrimitive.Item className={cn(item, variant === "destructive" && "active:bg-overlay-negative-pressed", className)} {...props} />
    </TextClassContext.Provider>
  );
}

export function MenubarCheckboxItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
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

export function MenubarLabel({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label className={cn("px-2 py-1.5 text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function MenubarSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn("-mx-1 my-1 border-t border-line", className)} {...props} />;
}

export function MenubarShortcut({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("ml-auto text-caption text-on-surface-subtlest", className)} {...props} />;
}
