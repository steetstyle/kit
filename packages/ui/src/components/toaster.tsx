"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useTheme } from "./theme-provider";

export { toast } from "sonner";

/** Sonner, styled with role tokens. Mount once near the root. */
export function Toaster(props: ToasterProps) {
  const { resolvedMode } = useTheme();
  return (
    <Sonner
      theme={resolvedMode}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast: "group rounded-lg bg-surface-popover text-on-surface shadow-overlay text-body-md",
          title: "text-label",
          description: "text-on-surface-subtle",
          actionButton: "bg-brand text-on-brand",
          cancelButton: "bg-neutral-subtle text-on-surface",
          error: "bg-negative-subtle text-on-surface [&_[data-icon]]:text-on-surface-negative",
          success: "bg-positive-subtle text-on-surface [&_[data-icon]]:text-on-surface-positive",
          warning: "bg-warning-subtle text-on-surface [&_[data-icon]]:text-on-surface-warning",
          info: "bg-info-subtle text-on-surface [&_[data-icon]]:text-on-surface-info",
        },
      }}
      {...props}
    />
  );
}
