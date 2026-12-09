import * as React from "react";
import { cn } from "../lib/utils";

/** What Field gives its control; InputGroup has no input of its own, so InputGroupInput receives these. */
type InputGroupFieldProps = Pick<React.ComponentProps<"input">, "id" | "aria-describedby" | "aria-invalid" | "aria-required">;
const InputGroupFieldContext = React.createContext<InputGroupFieldProps>({});

/**
 * An input with add-ons: an icon, a unit ("₺", ".com.tr") or a button, inside one border.
 * <InputGroup><InputGroupAddon><SearchIcon /></InputGroupAddon><InputGroupInput aria-label="Ara" /></InputGroup>
 */
export function InputGroup({
  className,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "aria-required": required,
  children,
  ...props
}: React.ComponentProps<"div"> & InputGroupFieldProps) {
  const field = React.useMemo(
    () => ({ id, "aria-describedby": describedBy, "aria-invalid": invalid, "aria-required": required }),
    [id, describedBy, invalid, required],
  );
  return (
    <InputGroupFieldContext.Provider value={field}>
      <div
        data-slot="input-group"
        role="group"
        className={cn(
          "flex h-control-md w-full min-w-0 items-stretch overflow-hidden rounded-md border border-line-input bg-surface-1 transition-colors",
          "hover:border-line-control",
          "has-[input:focus-visible]:border-line-focus has-[input:focus-visible]:outline-1 has-[input:focus-visible]:outline-line-focus",
          "has-[[aria-invalid=true]]:border-line-negative",
          "has-[input:disabled]:border-line-disabled has-[input:disabled]:bg-disabled",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </InputGroupFieldContext.Provider>
  );
}

/** Icon or text before or after the input; a sunken fill marks text add-ons, icons sit on the surface. */
export function InputGroupAddon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group-addon"
      className={cn(
        "flex shrink-0 items-center gap-1.5 px-inset-control text-body-md text-on-surface-subtle [&_svg]:size-icon-md",
        "[&>button]:-mx-2",
        className,
      )}
      {...props}
    />
  );
}

/** Text add-on with a sunken fill and a divider, e.g. "https://" or "₺". */
export function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex shrink-0 items-center bg-surface-2 px-inset-control text-body-md text-on-surface-subtle first:border-r last:border-l border-line-input",
        className,
      )}
      {...props}
    />
  );
}

export function InputGroupInput({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  const field = React.useContext(InputGroupFieldContext);
  return (
    <input
      {...field}
      type={type}
      data-slot="input-group-input"
      className={cn(
        "min-w-0 flex-1 bg-transparent px-inset-control text-body-md text-on-surface outline-none placeholder:text-on-surface-subtlest",
        "[[data-slot=input-group-addon]+&]:pl-0",
        "disabled:cursor-not-allowed disabled:text-on-disabled",
        className,
      )}
      {...props}
    />
  );
}
