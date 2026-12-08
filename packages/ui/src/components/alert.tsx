import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangleIcon, CheckCircle2Icon, InfoIcon, XCircleIcon } from "lucide-react";
import type * as React from "react";
import { cn } from "../lib/utils";

const alertVariants = cva("flex w-full gap-3 rounded-lg p-4 text-body-md [&>svg]:mt-0.5 [&>svg]:size-icon-lg [&>svg]:shrink-0", {
  variants: {
    tone: {
      neutral: "border border-line bg-surface-1 text-on-surface [&>svg]:text-on-surface-subtle",
      info: "bg-info-subtle text-on-surface [&>svg]:text-on-surface-info",
      positive: "bg-positive-subtle text-on-surface [&>svg]:text-on-surface-positive",
      warning: "bg-warning-subtle text-on-surface [&>svg]:text-on-surface-warning",
      negative: "bg-negative-subtle text-on-surface [&>svg]:text-on-surface-negative",
    },
  },
  defaultVariants: { tone: "neutral" },
});

const ICONS = { neutral: InfoIcon, info: InfoIcon, positive: CheckCircle2Icon, warning: AlertTriangleIcon, negative: XCircleIcon };

export interface AlertProps extends React.ComponentProps<"div">, VariantProps<typeof alertVariants> {
  /** Replace the tone icon; pass null to hide it. */
  icon?: React.ReactNode;
  /** Buttons on the right. */
  action?: React.ReactNode;
}

export function Alert({ className, tone, icon, action, children, ...props }: AlertProps) {
  const Icon = ICONS[tone ?? "neutral"];
  return (
    <div
      data-slot="alert"
      role={tone === "negative" || tone === "warning" ? "alert" : "status"}
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      {icon === undefined ? <Icon aria-hidden /> : icon}
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
      {action && <div className="flex shrink-0 items-start gap-2">{action}</div>}
    </div>
  );
}

export function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="alert-title" className={cn("text-label", className)} {...props} />;
}

export function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-description" className={cn("text-body-md", className)} {...props} />;
}
