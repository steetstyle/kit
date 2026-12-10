"use client";

import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import * as React from "react";
import { cn } from "../lib/utils";
import { inputClasses } from "./input";

/** What Field gives its control. Select has no element of its own, so SelectTrigger receives these. */
type SelectFieldProps = Pick<React.ComponentProps<"button">, "id" | "aria-describedby" | "aria-invalid" | "aria-required">;
const SelectFieldContext = React.createContext<SelectFieldProps>({});

export function Select({
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-required": required,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Root> & SelectFieldProps) {
  const field = React.useMemo(
    () => ({ id, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required }),
    [id, describedBy, invalid, required],
  );
  return (
    <SelectFieldContext.Provider value={field}>
      <SelectPrimitive.Root data-slot="select" {...props} />
    </SelectFieldContext.Provider>
  );
}
export const SelectGroup = (props: React.ComponentProps<typeof SelectPrimitive.Group>) => <SelectPrimitive.Group data-slot="select-group" {...props} />;
export const SelectValue = (props: React.ComponentProps<typeof SelectPrimitive.Value>) => <SelectPrimitive.Value data-slot="select-value" {...props} />;

export function SelectTrigger({ className, size = "md", children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger> & { size?: "sm" | "md" }) {
  const field = React.useContext(SelectFieldContext);
  return (
    <SelectPrimitive.Trigger
      {...field}
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        inputClasses,
        "items-center justify-between gap-2 whitespace-nowrap data-[placeholder]:text-on-surface-subtlest [&_svg]:size-icon-md [&_svg]:text-on-surface-subtle",
        size === "sm" ? "h-control-sm" : "h-control-md",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon aria-hidden />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({ className, children, position = "popper", ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position={position}
        className={cn(
          "relative z-50 max-h-(--radix-select-content-available-height) min-w-32 overflow-x-hidden overflow-y-auto rounded-md bg-surface-popover text-on-surface shadow-overlay",
          "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          position === "popper" && "w-full min-w-(--radix-select-trigger-width) data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton className="flex h-6 items-center justify-center">
          <ChevronUpIcon className="size-icon-md" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex h-6 items-center justify-center">
          <ChevronDownIcon className="size-icon-md" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label data-slot="select-label" className={cn("px-2 py-1.5 text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-menu-item w-full cursor-default items-center gap-2 rounded-sm py-1 pr-8 pl-2 text-body-md text-on-surface outline-none select-none",
        "data-[highlighted]:bg-overlay-hover data-[state=checked]:bg-selected data-[disabled]:pointer-events-none data-[disabled]:text-on-disabled",
        className,
      )}
      {...props}
    >
      <span className="absolute right-2 flex size-icon-md items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <CheckIcon className="size-icon-md" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

export function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator data-slot="select-separator" className={cn("-mx-1 my-1 border-t border-line", className)} {...props} />;
}
