"use client";

import { CheckIcon } from "lucide-react";
import { Menubar as MenuPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "../lib/utils";

const popup =
  "z-50 min-w-40 overflow-hidden rounded-md bg-surface-popover p-1 text-on-surface shadow-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95";
const item =
  "relative flex min-h-menu-item cursor-default items-center gap-2 rounded-sm px-2 text-body-md outline-none select-none data-[highlighted]:bg-overlay-hover data-[disabled]:pointer-events-none data-[disabled]:text-on-disabled [&_svg]:size-icon-md [&_svg]:shrink-0";

/** Row of menus (File, Edit, View …) with arrow-key movement between them. For desktop-style apps. */
export function Menubar({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Root>) {
  return (
    <MenuPrimitive.Root
      data-slot="menubar"
      className={cn("flex h-control-md items-center gap-1 rounded-md border border-line bg-surface-1 p-1", className)}
      {...props}
    />
  );
}

export const MenubarMenu = (props: React.ComponentProps<typeof MenuPrimitive.Menu>) => <MenuPrimitive.Menu {...props} />;
export const MenubarGroup = (props: React.ComponentProps<typeof MenuPrimitive.Group>) => <MenuPrimitive.Group data-slot="menubar-group" {...props} />;

export function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Trigger>) {
  return (
    <MenuPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "flex min-h-control-xs items-center rounded-sm px-2 text-label font-medium text-on-surface outline-none select-none",
        "hover:bg-overlay-hover focus-visible:outline-2 focus-visible:outline-line-focus data-[state=open]:bg-overlay-hover",
        className,
      )}
      {...props}
    />
  );
}

export function MenubarContent({ className, align = "start", alignOffset = -4, sideOffset = 8, ...props }: React.ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        data-slot="menubar-content"
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        className={cn(popup, "min-w-48", className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export function MenubarItem({ className, variant = "default", ...props }: React.ComponentProps<typeof MenuPrimitive.Item> & { variant?: "default" | "destructive" }) {
  return (
    <MenuPrimitive.Item
      data-slot="menubar-item"
      data-variant={variant}
      className={cn(item, variant === "destructive" && "text-on-surface-negative data-[highlighted]:bg-overlay-negative-hover", className)}
      {...props}
    />
  );
}

export function MenubarCheckboxItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="menubar-checkbox-item" className={cn(item, "pl-8", className)} {...props}>
      <span className="absolute left-2 flex size-icon-md items-center justify-center">
        <MenuPrimitive.ItemIndicator>
          <CheckIcon />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export function MenubarLabel({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label data-slot="menubar-label" className={cn("px-2 py-1.5 text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function MenubarSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator data-slot="menubar-separator" className={cn("-mx-1 my-1 border-t border-line", className)} {...props} />;
}

export function MenubarShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="menubar-shortcut" className={cn("ml-auto text-caption text-on-surface-subtlest", className)} {...props} />;
}
