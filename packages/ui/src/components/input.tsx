import type * as React from "react";
import { cn } from "../lib/utils";

export const inputClasses = [
  "flex w-full min-w-0 rounded-md border border-line-input bg-surface-1 px-inset-control text-body-md text-on-surface transition-colors outline-none",
  "placeholder:text-on-surface-subtlest hover:border-line-control",
  "focus-visible:border-line-focus focus-visible:outline-1 focus-visible:outline-line-focus",
  "aria-invalid:border-line-negative aria-invalid:focus-visible:outline-line-negative",
  "disabled:cursor-not-allowed disabled:border-line-disabled disabled:bg-disabled disabled:text-on-disabled",
].join(" ");

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        inputClasses,
        "h-control-md file:mr-3 file:border-0 file:bg-transparent file:text-label file:text-on-surface",
        className,
      )}
      {...props}
    />
  );
}
