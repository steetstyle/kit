import * as SelectPrimitive from "@rn-primitives/select";
import { CheckIcon, ChevronDownIcon } from "lucide-react-native";
import { cssInterop } from "react-native-css-interop";
import * as React from "react";
import { Platform, ScrollView, View } from "react-native";
import { cn, focusRing, SCREEN_INSETS } from "../lib/utils";
import { Icon } from "./icon";
import { TextClassContext } from "./text";

// Precompiled primitives drop className; register them so NativeWind turns it into style (as in Icon).
cssInterop(SelectPrimitive.Trigger, { className: { target: "style" } });
cssInterop(SelectPrimitive.Content, { className: { target: "style" } });
// On web, Value and Item put their props on Radix DOM elements: a NativeWind style object there is
// an invalid inline style, while the plain className works. Register them on native only.
if (Platform.OS !== "web") {
  cssInterop(SelectPrimitive.Value, { className: { target: "style" } });
  cssInterop(SelectPrimitive.Item, { className: { target: "style" } });
}
cssInterop(SelectPrimitive.ItemText, { className: { target: "style" } });
cssInterop(SelectPrimitive.ItemIndicator, { className: { target: "style" } });
cssInterop(SelectPrimitive.Label, { className: { target: "style" } });
cssInterop(SelectPrimitive.Separator, { className: { target: "style" } });

// On the web the overlay is a positioned layer in <body>: without a z-index it would sit under an open dialog (z-50).
const ABOVE_DIALOGS = { zIndex: 50 };

export type SelectOption = SelectPrimitive.Option;

/** What Field gives its control. Select has no view of its own, so SelectTrigger receives these. */
interface SelectFieldProps {
  nativeID?: string;
  "aria-labelledby"?: string;
  invalid?: boolean;
}
const SelectFieldContext = React.createContext<SelectFieldProps>({});

export function Select({ nativeID, "aria-labelledby": labelledBy, invalid, ...props }: React.ComponentProps<typeof SelectPrimitive.Root> & SelectFieldProps) {
  const field = React.useMemo(() => ({ nativeID, "aria-labelledby": labelledBy, invalid }), [nativeID, labelledBy, invalid]);
  return (
    <SelectFieldContext.Provider value={field}>
      <SelectPrimitive.Root {...props} />
    </SelectFieldContext.Provider>
  );
}
export const SelectGroup = SelectPrimitive.Group;

export function SelectValue({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  const { value, disabled } = SelectPrimitive.useRootContext();
  return <SelectPrimitive.Value className={cn("text-body-md", disabled ? "text-on-disabled" : value ? "text-on-surface" : "text-on-surface-subtlest", className)} {...props} />;
}

export function SelectTrigger({ className, children, size = "md", ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger> & { size?: "sm" | "md" }) {
  const { invalid, ...field } = React.useContext(SelectFieldContext);
  // <Select disabled> sets it on the root; the trigger draws it either way.
  const disabled = props.disabled ?? SelectPrimitive.useRootContext().disabled;
  return (
    <SelectPrimitive.Trigger
      {...field}
      aria-invalid={invalid || undefined}
      className={cn(
        "w-full flex-row items-center justify-between gap-2 rounded-md border border-line-input bg-surface-1 px-inset-control",
        focusRing,
        size === "sm" ? "h-control-sm" : "h-control-md",
        invalid && "border-line-negative",
        disabled && "border-line-disabled bg-disabled",
        className,
      )}
      {...props}
      disabled={disabled}
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <Icon as={ChevronDownIcon} className="text-on-surface-subtle" />
        </>
      )}
    </SelectPrimitive.Trigger>
  );
}

// Native draws no shadow ring, so a line marks the edge there (visible in dark mode, where the shadow is not).
const surface = "z-50 min-w-32 overflow-hidden rounded-md bg-surface-popover p-1 shadow-overlay native:border native:border-line";

/** At least as wide as the trigger, as on the web (Radix sets the width from the trigger there). */
function NativeSurface({ className, children }: { className?: string; children: React.ReactNode }) {
  const { triggerPosition } = SelectPrimitive.useRootContext();
  return (
    <View className={cn(surface, className)} style={triggerPosition ? { minWidth: triggerPosition.width } : undefined}>
      <ScrollView className="max-h-80">{children}</ScrollView>
    </View>
  );
}

export function SelectContent({ className, children, position = "popper", ...props }: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Overlay style={Platform.OS !== "web" ? { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 } : ABOVE_DIALOGS}>
        <TextClassContext.Provider value="text-on-surface">
          {Platform.OS === "web" ? (
            <SelectPrimitive.Content insets={SCREEN_INSETS} position={position} className={cn(surface, className)} {...props}>
              <SelectPrimitive.Viewport>
                <ScrollView className="max-h-80">{children}</ScrollView>
              </SelectPrimitive.Viewport>
            </SelectPrimitive.Content>
          ) : (
            // On iOS / Android the primitive's own view drops className, so the surface is an inner View.
            <SelectPrimitive.Content insets={SCREEN_INSETS} position={position} {...props}>
              <NativeSurface className={className}>{children}</NativeSurface>
            </SelectPrimitive.Content>
          )}
        </TextClassContext.Provider>
      </SelectPrimitive.Overlay>
    </SelectPrimitive.Portal>
  );
}

export function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label className={cn("px-2 py-1.5 text-caption text-on-surface-subtlest", className)} {...props} />;
}

export function SelectItem({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      className={cn(
        "relative min-h-menu-item w-full flex-row items-center web:flex gap-2 rounded-sm py-1 pr-8 pl-2 active:bg-overlay-pressed web:hover:bg-overlay-hover",
        props.disabled && "opacity-100",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className={cn("text-body-md text-on-surface", props.disabled && "text-on-disabled")} />
      <SelectPrimitive.ItemIndicator className="absolute right-2">
        <Icon as={CheckIcon} />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator className={cn("-mx-1 my-1 border-t border-line", className)} {...props} />;
}
