import * as React from "react";
import { TextInput, View } from "react-native";
import { cn } from "../lib/utils";
import { Text, TextClassContext } from "./text";

interface InputGroupContextValue {
  setFocused: (f: boolean) => void;
  /** What Field gives its control; InputGroup passes it on to InputGroupInput. */
  field: { nativeID?: string; "aria-labelledby"?: string };
}
const InputGroupContext = React.createContext<InputGroupContextValue>({ setFocused: () => {}, field: {} });

/**
 * An input with add-ons: an icon, a unit ("₺", ".com.tr") or a button, inside one border.
 * <InputGroup><InputGroupAddon><Icon as={SearchIcon} /></InputGroupAddon><InputGroupInput aria-label="Ara" /></InputGroup>
 */
export function InputGroup({
  className,
  invalid,
  disabled,
  nativeID,
  "aria-labelledby": labelledBy,
  children,
  ...props
}: React.ComponentProps<typeof View> & { invalid?: boolean; disabled?: boolean }) {
  const [focused, setFocused] = React.useState(false);
  const ctx = React.useMemo(() => ({ setFocused, field: { nativeID, "aria-labelledby": labelledBy } }), [nativeID, labelledBy]);
  return (
    <InputGroupContext.Provider value={ctx}>
      <View
        role="group"
        className={cn(
          "h-control-md w-full min-w-0 flex-row items-stretch overflow-hidden rounded-md border border-line-input bg-surface-1",
          focused && "border-line-focus",
          invalid && "border-line-negative",
          disabled && "border-line-disabled bg-disabled",
          className,
        )}
        {...props}
      >
        {/* Native has no sibling selectors: an icon add-on drops its padding on the side that meets the input. */}
        {React.Children.map(children, (child, i) => {
          if (!React.isValidElement<{ className?: string }>(child) || child.type !== InputGroupAddon) return child;
          const count = React.Children.count(children);
          return React.cloneElement(child, { className: cn(i > 0 && "pl-0", i < count - 1 && "pr-0", child.props.className) });
        })}
      </View>
    </InputGroupContext.Provider>
  );
}

/** Icon or text before or after the input. */
export function InputGroupAddon({ className, ...props }: React.ComponentProps<typeof View>) {
  return (
    <TextClassContext.Provider value="text-body-md text-on-surface-subtle">
      <View className={cn("shrink-0 flex-row items-center gap-1.5 px-inset-control", className)} {...props} />
    </TextClassContext.Provider>
  );
}

/** Text add-on with a sunken fill, e.g. "https://" or "₺". */
export function InputGroupText({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("self-stretch bg-surface-2 px-inset-control text-on-surface-subtle web:flex web:items-center", className)} {...props} />;
}

export function InputGroupInput({ className, onFocus, onBlur, editable = true, ...props }: React.ComponentProps<typeof TextInput>) {
  const { setFocused, field } = React.useContext(InputGroupContext);
  return (
    <TextInput
      {...field}
      editable={editable}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      className={cn(
        "min-w-0 flex-1 bg-transparent px-inset-control text-body-md text-on-surface placeholder:text-on-surface-subtlest web:outline-none",
        !editable && "text-on-disabled",
        className,
      )}
      {...props}
    />
  );
}
