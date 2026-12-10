import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

export const itemVariants = cva("flex w-full items-center gap-3 rounded-md text-on-surface transition-colors", {
  variants: {
    variant: {
      default: "",
      outline: "border border-line",
      muted: "bg-surface-2",
    },
    size: {
      sm: "min-h-menu-item gap-2.5 px-3 py-2",
      md: "min-h-table-row px-inset-control py-3",
    },
  },
  defaultVariants: { variant: "default", size: "md" },
});

/**
 * A list row: media, title + description, actions. `asChild` makes the whole row a link
 * (hover and focus are added then); keep buttons in ItemActions, not inside a link row.
 */
export function Item({ className, variant, size, asChild = false, ...props }: React.ComponentProps<"div"> & VariantProps<typeof itemVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="item"
      data-variant={variant ?? "default"}
      className={cn(itemVariants({ variant, size }), asChild && ["text-left hover:bg-overlay-hover active:bg-overlay-pressed", focusRing], className)}
      {...props}
    />
  );
}

export function ItemMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-media"
      className={cn("flex shrink-0 items-center justify-center text-on-surface-subtle [&_svg:not([class*='size-'])]:size-icon-lg", className)}
      {...props}
    />
  );
}

export function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-content" className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)} {...props} />;
}

export function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-title" className={cn("truncate text-label text-on-surface", className)} {...props} />;
}

export function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="item-description" className={cn("line-clamp-2 text-body-md text-on-surface-subtle", className)} {...props} />;
}

export function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-actions" className={cn("flex shrink-0 items-center gap-2", className)} {...props} />;
}
