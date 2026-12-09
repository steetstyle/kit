import type * as React from "react";
import { cn } from "../lib/utils";

/** An empty state: what is missing and the one action that fills it ("Henüz sipariş yok" + "Sipariş oluştur"). */
export function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-stack-form rounded-lg p-inset-card text-center", className)}
      {...props}
    />
  );
}

export function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2", className)} {...props} />;
}

/** An icon in a soft circle; decorative, so it is hidden from screen readers. */
export function EmptyMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-media"
      aria-hidden
      className={cn("mb-2 flex size-control-xl items-center justify-center rounded-full bg-neutral-subtle text-on-surface-subtle [&_svg]:size-icon-xl", className)}
      {...props}
    />
  );
}

export function EmptyTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="empty-title" className={cn("text-heading-sm text-on-surface", className)} {...props} />;
}

export function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="empty-description" className={cn("text-body-md text-on-surface-subtle", className)} {...props} />;
}

export function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-content" className={cn("flex w-full max-w-sm flex-col items-center gap-2", className)} {...props} />;
}
