import { MinusIcon } from "lucide-react-native";
import * as React from "react";
import { Platform, TextInput, View } from "react-native";
import { cn } from "../lib/utils";
import { useControllable } from "../lib/use-controllable";
import { Icon } from "./icon";
import { Text } from "./text";

/** Same pattern strings as the web library: pass as `pattern` to accept digits only. */
export const REGEXP_ONLY_DIGITS = "^\\d+$";

interface OTPContextValue {
  value: string;
  maxLength: number;
  focused: boolean;
  invalid?: boolean;
}

const OTPContext = React.createContext<OTPContextValue | null>(null);

export interface InputOTPProps {
  maxLength: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  /** Regular expression every typed character must match, e.g. REGEXP_ONLY_DIGITS. */
  pattern?: string;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

/**
 * One-time code field: one box per character. One hidden text field takes the typing, paste and the
 * platform's SMS autofill; InputOTPSlot only draws the characters.
 */
export function InputOTP({
  maxLength,
  value,
  defaultValue = "",
  onChange,
  onComplete,
  pattern,
  disabled,
  invalid,
  autoFocus,
  className,
  containerClassName,
  children,
  ...props
}: InputOTPProps) {
  const [code, setCode] = useControllable<string>(value, defaultValue, onChange);
  const [focused, setFocused] = React.useState(false);
  const re = React.useMemo(() => (pattern ? new RegExp(pattern) : null), [pattern]);
  const digitsOnly = pattern === REGEXP_ONLY_DIGITS;

  return (
    <OTPContext.Provider value={{ value: code, maxLength, focused, invalid }}>
      <View className={cn("flex-row items-center gap-2", disabled && "opacity-100", containerClassName)}>
        {children}
        <TextInput
          value={code}
          editable={!disabled}
          maxLength={maxLength}
          autoFocus={autoFocus}
          keyboardType={digitsOnly ? "number-pad" : "default"}
          textContentType="oneTimeCode"
          autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
          caretHidden
          aria-invalid={invalid || undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={(text) => {
            if (re && text && !text.split("").every((c) => re.test(c) || re.test(text))) return;
            setCode(text);
            if (text.length === maxLength) onComplete?.(text);
          }}
          // Invisible but full size, so a tap anywhere on the boxes focuses it.
          className={cn("absolute inset-0 opacity-0", className)}
          {...props}
        />
      </View>
    </OTPContext.Provider>
  );
}

export function InputOTPGroup({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("flex-row items-center", className)} {...props} />;
}

export function InputOTPSlot({ index, className, ...props }: React.ComponentProps<typeof View> & { index: number }) {
  const ctx = React.useContext(OTPContext);
  if (!ctx) throw new Error("InputOTPSlot must be used inside <InputOTP>.");
  const char = ctx.value[index];
  const active = ctx.focused && index === Math.min(ctx.value.length, ctx.maxLength - 1);
  return (
    <View
      aria-invalid={ctx.invalid || undefined}
      className={cn(
        "h-control-md w-control-md items-center justify-center border-y border-r border-line-input bg-surface-1 first:rounded-l-md first:border-l last:rounded-r-md",
        active && "z-10 border-line-focus",
        ctx.invalid && "border-line-negative",
        className,
      )}
      {...props}
    >
      <Text>{char}</Text>
      {active && !char ? <View className="absolute h-4 w-px bg-brand-mark" /> : null}
    </View>
  );
}

export function InputOTPSeparator(props: React.ComponentProps<typeof View>) {
  return (
    <View role="separator" {...props}>
      <Icon as={MinusIcon} className="text-on-surface-subtlest" />
    </View>
  );
}
