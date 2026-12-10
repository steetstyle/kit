"use client";

import { cva } from "class-variance-authority";
import { ChevronDownIcon } from "lucide-react";
import { NavigationMenu as NavPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "../lib/utils";

/** Site navigation: top-level links, and triggers that open a panel of links. Use for page navigation, not for actions (use DropdownMenu). */
export function NavigationMenu({ className, children, viewport = true, ...props }: React.ComponentProps<typeof NavPrimitive.Root> & { viewport?: boolean }) {
  return (
    <NavPrimitive.Root data-slot="navigation-menu" data-viewport={viewport} className={cn("relative flex max-w-max flex-1 items-center justify-center", className)} {...props}>
      {children}
      {viewport && <NavigationMenuViewport />}
    </NavPrimitive.Root>
  );
}

export function NavigationMenuList({ className, ...props }: React.ComponentProps<typeof NavPrimitive.List>) {
  return <NavPrimitive.List data-slot="navigation-menu-list" className={cn("flex flex-1 list-none items-center justify-center gap-1", className)} {...props} />;
}

export function NavigationMenuItem({ className, ...props }: React.ComponentProps<typeof NavPrimitive.Item>) {
  return <NavPrimitive.Item data-slot="navigation-menu-item" className={cn("relative", className)} {...props} />;
}

export const navigationMenuTriggerStyle = cva(
  [
    "inline-flex h-control-md w-max items-center justify-center gap-1 rounded-md bg-transparent px-3 text-label font-medium text-on-surface outline-none transition-colors",
    "hover:bg-overlay-hover focus-visible:outline-2 focus-visible:outline-line-focus data-[state=open]:bg-overlay-hover data-[active=true]:bg-overlay-hover disabled:pointer-events-none disabled:text-on-disabled",
  ].join(" "),
);

export function NavigationMenuTrigger({ className, children, ...props }: React.ComponentProps<typeof NavPrimitive.Trigger>) {
  return (
    <NavPrimitive.Trigger data-slot="navigation-menu-trigger" className={cn(navigationMenuTriggerStyle(), "group", className)} {...props}>
      {children}
      <ChevronDownIcon aria-hidden className="size-icon-sm transition duration-200 group-data-[state=open]:rotate-180" />
    </NavPrimitive.Trigger>
  );
}

export function NavigationMenuContent({ className, ...props }: React.ComponentProps<typeof NavPrimitive.Content>) {
  return (
    <NavPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "top-0 left-0 w-full p-2 md:absolute md:w-auto",
        "data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in-0 data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out-0",
        className,
      )}
      {...props}
    />
  );
}

export function NavigationMenuViewport({ className, ...props }: React.ComponentProps<typeof NavPrimitive.Viewport>) {
  return (
    <div className="absolute top-full left-0 isolate z-50 flex justify-center">
      <NavPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(
          "origin-top-center relative mt-1.5 h-(--radix-navigation-menu-viewport-height) w-full overflow-hidden rounded-md bg-surface-popover text-on-surface shadow-overlay md:w-(--radix-navigation-menu-viewport-width)",
          "data-[state=open]:animate-in data-[state=open]:zoom-in-90 data-[state=closed]:animate-out data-[state=closed]:zoom-out-95",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export function NavigationMenuLink({ className, ...props }: React.ComponentProps<typeof NavPrimitive.Link>) {
  return (
    <NavPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "flex flex-col gap-1 rounded-sm p-2 text-body-md text-on-surface outline-none transition-colors",
        "hover:bg-overlay-hover focus-visible:outline-2 focus-visible:outline-line-focus data-[active=true]:bg-overlay-hover [&_svg]:size-icon-md",
        className,
      )}
      {...props}
    />
  );
}
