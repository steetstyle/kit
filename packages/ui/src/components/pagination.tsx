import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "../lib/utils";
import { buttonVariants } from "./button";

export function Pagination({ className, "aria-label": label = "Pagination", ...props }: React.ComponentProps<"nav">) {
  return <nav data-slot="pagination" aria-label={label} className={cn("flex w-full justify-center", className)} {...props} />;
}

export function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex flex-row items-center gap-1", className)} {...props} />;
}

export function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

export interface PaginationLinkProps extends React.ComponentProps<"a"> {
  /** The current page: outlined and announced with aria-current. */
  isActive?: boolean;
  size?: "icon" | "md";
}

export function PaginationLink({ className, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    <a
      data-slot="pagination-link"
      aria-current={isActive ? "page" : undefined}
      data-active={isActive || undefined}
      className={cn(buttonVariants({ variant: isActive ? "outline" : "ghost", size }), className)}
      {...props}
    />
  );
}

/** Previous page. Pass the text in the page's language ("Önceki"). */
export function PaginationPrevious({ className, children = "Previous", ...props }: PaginationLinkProps) {
  return (
    <PaginationLink size="md" className={cn("gap-1 pl-2.5", className)} {...props}>
      <ChevronLeftIcon aria-hidden />
      <span>{children}</span>
    </PaginationLink>
  );
}

/** Next page. Pass the text in the page's language ("Sonraki"). */
export function PaginationNext({ className, children = "Next", ...props }: PaginationLinkProps) {
  return (
    <PaginationLink size="md" className={cn("gap-1 pr-2.5", className)} {...props}>
      <span>{children}</span>
      <ChevronRightIcon aria-hidden />
    </PaginationLink>
  );
}

export function PaginationEllipsis({ className, label = "More pages", ...props }: React.ComponentProps<"span"> & { label?: string }) {
  return (
    <span data-slot="pagination-ellipsis" className={cn("flex size-control-md items-center justify-center text-on-surface-subtle", className)} {...props}>
      <MoreHorizontalIcon aria-hidden className="size-icon-md" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
