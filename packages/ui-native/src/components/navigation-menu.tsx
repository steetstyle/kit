import * as NavPrimitive from "@rn-primitives/navigation-menu";
import { cva } from "class-variance-authority";
import { ChevronDownIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import * as React from "react";
import { View } from "react-native";
import { cn } from "../lib/utils";
import { useControllable } from "../lib/use-controllable";
import { Icon } from "./icon";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(NavPrimitive.Root, { className: { target: "style" } });
cssInterop(NavPrimitive.List, { className: { target: "style" } });
cssInterop(NavPrimitive.Item, { className: { target: "style" } });
cssInterop(NavPrimitive.Trigger, { className: { target: "style" } });
cssInterop(NavPrimitive.Content, { className: { target: "style" } });
cssInterop(NavPrimitive.Link, { className: { target: "style" } });

export interface NavigationMenuProps extends Omit<React.ComponentProps<typeof NavPrimitive.Root>, "value" | "onValueChange"> {
  /** `value` of the open NavigationMenuItem; leave out to let the menu keep it. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
  /** Accepted for the same API as the web menu; native always shows content in a popover. */
  viewport?: boolean;
}

/** Site navigation: top-level links, and triggers that open a panel of links. Each NavigationMenuItem needs a `value`. */
export function NavigationMenu({ className, value, defaultValue, onValueChange, viewport: _viewport, ...props }: NavigationMenuProps) {
  const [open, setOpen] = useControllable<string | undefined>(value, defaultValue, onValueChange);
  return <NavPrimitive.Root value={open} onValueChange={setOpen} className={cn("relative flex-row items-center justify-center", className)} {...props} />;
}

export function NavigationMenuList({ className, ...props }: React.ComponentProps<typeof NavPrimitive.List>) {
  return <NavPrimitive.List className={cn("flex-row items-center justify-center gap-1", className)} {...props} />;
}

export function NavigationMenuItem({ className, ...props }: React.ComponentProps<typeof NavPrimitive.Item>) {
  return <NavPrimitive.Item className={cn("relative", className)} {...props} />;
}

export const navigationMenuTriggerStyle = cva("h-control-md w-max flex-row items-center justify-center gap-1 rounded-md bg-transparent px-3 active:bg-overlay-pressed web:hover:bg-overlay-hover");

export function NavigationMenuTrigger({ className, children, ...props }: React.ComponentProps<typeof NavPrimitive.Trigger>) {
  const { value } = NavPrimitive.useRootContext();
  const { value: itemValue } = NavPrimitive.useItemContext();
  const open = value !== undefined && value === itemValue;
  return (
    <TextClassContext.Provider value="text-label text-on-surface">
      <NavPrimitive.Trigger className={cn(navigationMenuTriggerStyle(), open && "bg-overlay-pressed", className)} {...props}>
        {(state) => (
          <>
            {typeof children === "function" ? children(state) : children}
            {/* Always set a rotate class: NativeWind cannot add a CSS variable after the first render. */}
            <View className={open ? "rotate-180" : "rotate-0"}>
              <Icon as={ChevronDownIcon} className="size-icon-sm" />
            </View>
          </>
        )}
      </NavPrimitive.Trigger>
    </TextClassContext.Provider>
  );
}

export function NavigationMenuContent({ className, ...props }: React.ComponentProps<typeof NavPrimitive.Content>) {
  return (
    <NavPrimitive.Portal>
      <TextClassContext.Provider value="text-body-md text-on-surface">
        <NavPrimitive.Content className={cn("z-50 mt-1.5 min-w-48 rounded-md bg-surface-popover p-2 shadow-overlay", className)} {...props} />
      </TextClassContext.Provider>
    </NavPrimitive.Portal>
  );
}

/** Kept for the same API as the web menu; on native the content is positioned by NavigationMenuContent itself. */
export const NavigationMenuViewport = NavPrimitive.Viewport;

export function NavigationMenuLink({ className, onPress, ...props }: React.ComponentProps<typeof NavPrimitive.Link>) {
  const { onValueChange } = NavPrimitive.useRootContext();
  return (
    <TextClassContext.Provider value="text-body-md text-on-surface">
      <NavPrimitive.Link
        className={cn("min-h-menu-item gap-1 rounded-sm p-2 active:bg-overlay-pressed web:hover:bg-overlay-hover", className)}
        // Choosing a link closes the menu, as on web; otherwise the open panel stays above the next screen.
        onPress={(e) => {
          onPress?.(e);
          onValueChange(""); // "" is closed, as in the primitive; undefined would mean uncontrolled.
        }}
        {...props}
      />
    </TextClassContext.Provider>
  );
}
