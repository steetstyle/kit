"use client";

import * as React from "react";
import { cn } from "../lib/utils";
import { Label } from "./label";

export interface FieldProps extends Omit<React.ComponentProps<"div">, "children"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  /** An error message; marks the control aria-invalid and links it with aria-describedby. */
  error?: React.ReactNode;
  required?: boolean;
  /** One form control (Input, Textarea, Select trigger, Checkbox …). */
  children: React.ReactElement<Record<string, unknown>>;
}

/** Label + control + description + error, wired for screen readers. */
export function Field({ label, description, error, required, children, className, ...props }: FieldProps) {
  const autoId = React.useId();
  const id = (children.props.id as string | undefined) ?? autoId;
  const descId = description ? `${id}-description` : undefined;
  const errId = error ? `${id}-error` : undefined;
  const describedBy = [descId, errId].filter(Boolean).join(" ") || undefined;
  return (
    <div data-slot="field" className={cn("flex flex-col gap-1.5", className)} {...props}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {required && (
            <span aria-hidden className="text-on-surface-negative">
              *
            </span>
          )}
        </Label>
      )}
      {React.cloneElement(children, {
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
      })}
      {description && (
        <p id={descId} className="text-caption text-on-surface-subtlest">
          {description}
        </p>
      )}
      {error && (
        <p id={errId} className="text-caption text-on-surface-negative">
          {error}
        </p>
      )}
    </div>
  );
}
