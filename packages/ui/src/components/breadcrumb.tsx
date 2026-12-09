import { ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";
import { Slot } from "radix-ui";
import type * as React from "react";
import { cn, focusRing } from "../lib/utils";

export function Breadcrumb({ "aria-label": label = "Breadcrumb", ...props }: React.ComponentProps<"nav">) {
  return <nav data-slot="breadcrumb" aria-label={label} {...props} />;
}

export function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return <ol data-slot="breadcrumb-list" className={cn("flex flex-wrap items-center gap-1.5 text-body-md text-on-surface-subtle", className)} {...props} />;
}

export function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />;
}

/** A link to a parent page; `asChild` for a router Link. */
export function BreadcrumbLink({ className, asChild = false, ...props }: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn("rounded-sm text-on-surface-subtle transition-colors hover:text-on-surface hover:underline", focusRing, className)}
      {...props}
    />
  );
}

/** The current page: not a link, announced with aria-current. */
export function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="breadcrumb-page" aria-current="page" className={cn("text-on-surface", className)} {...props} />;
}

export function BreadcrumbSeparator({ className, children, ...props }: React.ComponentProps<"li">) {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden className={cn("[&>svg]:size-icon-sm", className)} {...props}>
      {children ?? <ChevronRightIcon />}
    </li>
  );
}

/** Stands for collapsed items; give it a label in the page's language. */
export function BreadcrumbEllipsis({ className, label = "More", ...props }: React.ComponentProps<"span"> & { label?: string }) {
  return (
    <span data-slot="breadcrumb-ellipsis" className={cn("flex size-control-xs items-center justify-center", className)} {...props}>
      <MoreHorizontalIcon aria-hidden className="size-icon-md" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
