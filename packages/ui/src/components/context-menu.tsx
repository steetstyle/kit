"use client";

import { CheckIcon } from "lucide-react";
import { ContextMenu as MenuPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "../lib/utils";

const popup =
  "z-50 min-w-40 overflow-hidden rounded-md bg-surface-popover p-1 text-on-surface shadow-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95";
const item =
  "relative flex min-h-menu-item cursor-default items-center gap-2 rounded-sm px-2 text-body-md outline-none select-none data-[highlighted]:bg-overlay-hover data-[disabled]:pointer-events-none data-[disabled]:text-on-disabled [&_svg]:size-icon-md [&_svg]:shrink-0";

/** Menu that opens on right click (web) or long press (native) over its trigger area. Keep every action reachable elsewhere too. */
export const ContextMenu = (props: React.ComponentProps<typeof MenuPrimitive.Root>) => <MenuPrimitive.Root data-slot="context-menu" {...props} />;
export const ContextMenuTrigger = (props: React.ComponentProps<typeof MenuPrimitive.Trigger>) => <MenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />;
export const ContextMenuGroup = (props: React.ComponentProps<typeof MenuPrimitive.Group>) => <MenuPrimitive.Group data-slot="context-menu-group" {...props} />;

export function ContextMenuContent({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content data-slot="context-menu-content" className={cn(popup, className)} {...props} />
    </MenuPrimitive.Portal>
  );
}

export function ContextMenuItem({ className, variant = "default", ...props }: React.ComponentProps<typeof MenuPrimitive.Item> & { variant?: "default" | "destructive" }) {
  return (
    <MenuPrimitive.Item
      data-slot="context-menu-item"
      data-variant={variant}
      className={cn(item, variant === "destructive" && "text-on-surface-negative data-[highlighted]:bg-overlay-negative-hover", className)}
      {...props}
    />
  );
}

export function ContextMenuCheckboxItem({ className, children, ...props }: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="context-menu-checkbox-item" className={cn(item, "pl-8", className)} {...props}>
      <span className="absolute left-2 flex size-icon-md items-center justify-center">
        <MenuPrimitive.ItemIndicator>
          <CheckIcon />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export function ContextMenuLabel({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label data-slot="context-menu-label" className={cn("px-2 py-1.5 text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator data-slot="context-menu-separator" className={cn("-mx-1 my-1 border-t border-line", className)} {...props} />;
}

export function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="context-menu-shortcut" className={cn("ml-auto text-caption text-on-surface-subtlest", className)} {...props} />;
}
