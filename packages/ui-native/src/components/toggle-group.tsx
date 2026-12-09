import * as ToggleGroupPrimitive from "@rn-primitives/toggle-group";
import type { VariantProps } from "class-variance-authority";
import { cssInterop } from "react-native-css-interop";
import * as React from "react";
import { useControllable } from "../lib/use-controllable";
import { cn } from "../lib/utils";
import { TextClassContext } from "./text";
import { toggleVariants } from "./toggle";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(ToggleGroupPrimitive.Root, { className: { target: "style" } });
cssInterop(ToggleGroupPrimitive.Item, { className: { target: "style" } });

const ToggleGroupContext = React.createContext<VariantProps<typeof toggleVariants>>({});
// Native has no :first-child / :last-child, so ToggleGroup tells each outline item where it sits.
const ItemPosition = React.createContext<{ first: boolean; last: boolean }>({ first: true, last: true });

type Base = Omit<React.ComponentProps<typeof ToggleGroupPrimitive.Root>, "type" | "value" | "onValueChange"> & VariantProps<typeof toggleVariants>;
type Single = { type: "single"; value?: string; defaultValue?: string; onValueChange?: (value: string | undefined) => void };
type Multiple = { type: "multiple"; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void };
export type ToggleGroupProps = Base & (Single | Multiple);

/** A set of toggles: type="single" (Sola / Ortaya / Sağa) or type="multiple" (Kalın + İtalik). */
export function ToggleGroup({ className, variant, size, children, type, value, defaultValue, onValueChange, ...props }: ToggleGroupProps) {
  const [current, setCurrent] = useControllable<string | string[] | undefined>(
    value,
    defaultValue ?? (type === "multiple" ? [] : undefined),
    onValueChange as (v: string | string[] | undefined) => void,
  );
  const ctx = React.useMemo(() => ({ variant, size }), [variant, size]);
  const root =
    type === "multiple"
      ? { type, value: (current as string[]) ?? [], onValueChange: setCurrent as (v: string[]) => void }
      : { type, value: current as string | undefined, onValueChange: setCurrent as (v: string | undefined) => void };
  return (
    <ToggleGroupPrimitive.Root className={cn("flex-row items-center gap-1 self-start", variant === "outline" && "gap-0", className)} {...props} {...root}>
      <ToggleGroupContext.Provider value={ctx}>
        {React.Children.toArray(children).map((child, i, all) => (
          <ItemPosition.Provider key={React.isValidElement(child) ? child.key : i} value={{ first: i === 0, last: i === all.length - 1 }}>
            {child}
          </ItemPosition.Provider>
        ))}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

export function ToggleGroupItem({ className, variant, size, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  const ctx = React.useContext(ToggleGroupContext);
  const pos = React.useContext(ItemPosition);
  const root = ToggleGroupPrimitive.useRootContext();
  const on = Array.isArray(root.value) ? root.value.includes(props.value) : root.value === props.value;
  const v = ctx.variant ?? variant;
  return (
    <TextClassContext.Provider value={cn("text-label font-medium", on ? "text-on-surface" : "text-on-surface-subtle", props.disabled && "text-on-disabled")}>
      <ToggleGroupPrimitive.Item
        className={cn(
          toggleVariants({ variant: v, size: ctx.size ?? size }),
          on && "bg-selected",
          // Outline items share borders like ButtonGroup.
          v === "outline" && cn("rounded-none", !pos.first && "-ml-px", pos.first && "rounded-l-md", pos.last && "rounded-r-md"),
          className,
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}
