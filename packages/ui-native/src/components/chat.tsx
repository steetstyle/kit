import { ArrowUpIcon, SquareIcon } from "lucide-react-native";
import * as React from "react";
import { Animated, ScrollView, TextInput, View } from "react-native";
import { useFontFamily } from "../lib/fonts";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Icon } from "./icon";
import { Text, TextClassContext } from "./text";

type From = "user" | "assistant";
const MessageContext = React.createContext<From>("assistant");

/**
 * The scrolling conversation. Put ChatMessage items inside and ChatFooter (with ChatComposer) after it.
 * It keeps the newest message in view as content grows.
 */
export function ChatThread({ className, contentContainerClassName, children, ...props }: React.ComponentProps<typeof ScrollView>) {
  const ref = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  return (
    <ScrollView
      ref={ref}
      role="log"
      aria-live="polite"
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() => ref.current?.scrollToEnd({ animated: true })}
      className={cn("flex-1", className)}
      contentContainerClassName={cn("grow px-4 pt-12", contentContainerClassName)}
      {...props}
    >
      {children}
    </ScrollView>
  );
}

/** One turn. The user's text sits in a bubble on the right; the assistant's reply is plain reading text. */
export function ChatMessage({ from, className, children, ...props }: React.ComponentProps<typeof View> & { from: From }) {
  return (
    <MessageContext.Provider value={from}>
      <View className={cn("mx-auto w-full max-w-3xl py-2", from === "user" ? "items-end gap-1" : "items-stretch", className)} {...props}>
        {children}
      </View>
    </MessageContext.Provider>
  );
}

export function ChatMessageContent({ className, style, children, ...props }: React.ComponentProps<typeof View>) {
  const from = React.useContext(MessageContext);
  return (
    <TextClassContext.Provider value="text-reading text-on-surface">
      <View
        className={cn(from === "user" && "rounded-xl bg-neutral-subtle px-4 py-2.5", className)}
        // NativeWind (Tailwind 3) has no max-w-4/5; the web class is max-w-4/5.
        style={[from === "user" ? { maxWidth: "80%" } : undefined, style]}
        {...props}
      >
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </View>
    </TextClassContext.Provider>
  );
}

/** Copy, retry, rate … under a message. Always visible on touch screens (there is no hover). */
export function ChatMessageActions({ className, ...props }: React.ComponentProps<typeof View>) {
  const from = React.useContext(MessageContext);
  return <View className={cn("flex-row items-center gap-0.5", from === "assistant" ? "mt-2" : "-mt-px", className)} {...props} />;
}

export function ChatMessageAction({ label, className, children, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} className={cn("rounded-sm", className)} {...props}>
      <TextClassContext.Provider value="text-on-surface-subtle">{children as React.ReactNode}</TextClassContext.Provider>
    </Button>
  );
}

function Dot({ delay }: { delay: number }) {
  const opacity = React.useRef(new Animated.Value(0.3)).current;
  React.useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 400, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [delay, opacity]);
  return <Animated.View style={{ opacity }} className="size-1.5 rounded-full bg-neutral-mark" />;
}

/** "Thinking…": three pulsing dots; the label is read by screen readers. */
export function ChatTyping({ label = "Thinking", className }: { label?: string; className?: string }) {
  return (
    <View role="progressbar" aria-label={label} className={cn("h-control-sm flex-row items-center gap-1", className)}>
      {[0, 150, 300].map((d) => (
        <Dot key={d} delay={d} />
      ))}
    </View>
  );
}

/** Holds the composer at the bottom of the screen. */
export function ChatFooter({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("mx-auto w-full max-w-3xl bg-surface-2 px-4 pt-4 pb-2", className)} {...props} />;
}

export interface ChatComposerProps extends React.ComponentProps<typeof View> {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  running?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  label?: string;
  sendLabel?: string;
  stopLabel?: string;
}

/** The prompt box. The send button sends (on phones Return adds a line, as in messaging apps); it grows up to 18rem. */
export function ChatComposer({
  value,
  onValueChange,
  onSubmit,
  placeholder = "How can I help you today?",
  running = false,
  onStop,
  disabled = false,
  leading,
  trailing,
  label,
  sendLabel = "Send message",
  stopLabel = "Stop",
  className,
  ...props
}: ChatComposerProps) {
  const canSend = value.trim().length > 0 && !disabled && !running;
  const fontFamily = useFontFamily("sans");
  return (
    <View className={cn("w-full gap-2 rounded-xl border border-line bg-surface-1 px-3.5 pt-3 pb-2.5", disabled && "bg-disabled", className)} {...props}>
      <TextInput
        multiline
        value={value}
        editable={!disabled}
        aria-label={label ?? placeholder}
        placeholder={placeholder}
        onChangeText={onValueChange}
        submitBehavior="newline"
        // One line when empty (react-native-web renders two rows by default); it grows with the text.
        numberOfLines={1}
        style={fontFamily ? { fontFamily } : undefined}
        className="max-h-72 min-h-6 w-full text-body-lg text-on-surface placeholder:text-on-surface-subtlest web:outline-none"
      />
      <View className="flex-row items-center gap-1">
        {leading}
        <View className="ml-auto flex-row items-center gap-1">
          {trailing}
          {running ? (
            <Button size="icon-sm" className="rounded-sm" aria-label={stopLabel} onPress={onStop}>
              <Icon as={SquareIcon} />
            </Button>
          ) : (
            <Button size="icon-sm" className="rounded-sm" aria-label={sendLabel} disabled={!canSend} onPress={() => canSend && onSubmit(value)}>
              <Icon as={ArrowUpIcon} />
            </Button>
          )}
        </View>
      </View>
    </View>
  );
}

/** A small icon button in the composer toolbar (attach, model picker trigger). */
export function ChatComposerButton({ className, children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="ghost" size="icon-sm" className={cn("rounded-sm", className)} {...props}>
      <TextClassContext.Provider value="text-on-surface-subtle">{children as React.ReactNode}</TextClassContext.Provider>
    </Button>
  );
}

/** New chat: a greeting with the composer centred under it. */
export function ChatEmpty({ icon, title, className, children, ...props }: React.ComponentProps<typeof View> & { icon?: React.ReactNode; title: React.ReactNode }) {
  return (
    <View className={cn("grow items-center justify-center px-4", className)} {...props}>
      <View className="mx-auto w-full max-w-2xl gap-5">
        <View className="flex-row items-center justify-center gap-3">
          <TextClassContext.Provider value="size-7 text-on-surface-brand">{icon}</TextClassContext.Provider>
          <Text role="heading" className="font-heading text-heading-lg font-normal sm:text-display">
            {title}
          </Text>
        </View>
        {children}
      </View>
    </View>
  );
}

export function ChatDisclaimer({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("pt-2 text-center text-caption text-on-surface-subtlest", className)} {...props} />;
}
