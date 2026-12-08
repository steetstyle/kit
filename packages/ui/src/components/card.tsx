import type * as React from "react";
import { cn } from "../lib/utils";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card"
      className={cn("flex flex-col gap-stack-form rounded-lg border border-line bg-surface-1 py-inset-card text-on-surface", className)}
      {...props}
    />
  );
}

export interface CardHeaderProps extends React.ComponentProps<"div"> {
  /** A button or menu shown on the right of the title. */
  action?: React.ReactNode;
}

export function CardHeader({ className, action, children, ...props }: CardHeaderProps) {
  return (
    <div data-slot="card-header" className={cn("flex items-start gap-4 px-inset-card", className)} {...props}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
      {action && <div data-slot="card-action" className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return <h3 data-slot="card-title" className={cn("text-heading-sm text-on-surface", className)} {...props} />;
}

export function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("text-body-md text-on-surface-subtle", className)} {...props} />;
}

export function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-inset-card", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("flex items-center gap-2 px-inset-card", className)} {...props} />;
}
