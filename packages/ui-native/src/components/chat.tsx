import { ArrowUpIcon, SquareIcon, XIcon } from "lucide-react-native";
import * as React from "react";
import { Animated, Platform, ScrollView, TextInput, View } from "react-native";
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
      contentContainerClassName={cn("grow px-3 pt-3", contentContainerClassName)}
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
      <View className={cn("mx-auto w-full max-w-3xl px-4", from === "user" ? "items-end pt-6" : "items-stretch pt-2", className)} {...props}>
        {children}
      </View>
    </MessageContext.Provider>
  );
}

export function ChatMessageContent({ className, style, children, ...props }: React.ComponentProps<typeof View>) {
  const from = React.useContext(MessageContext);
  return (
    <TextClassContext.Provider value={from === "user" ? "text-message text-on-surface" : "text-reading text-on-surface"}>
      <View
        className={cn(from === "user" ? "rounded-xl bg-surface-3 px-4 py-3" : "pl-1 sm:pr-14", className)}
        // NativeWind (Tailwind 3) has no fractional max-width; the web class is max-w-17/20.
        style={[from === "user" ? { maxWidth: "85%" } : undefined, style]}
        {...props}
      >
        {typeof children === "string" ? <Text>{children}</Text> : children}
      </View>
    </TextClassContext.Provider>
  );
}

/** Copy, retry, rate … under a message, 8px below it. */
export function ChatMessageActions({ className, ...props }: React.ComponentProps<typeof View>) {
  const from = React.useContext(MessageContext);
  return <View className={cn("mt-2 flex-row items-center", from === "assistant" ? "-ml-0.5" : "justify-end", className)} {...props} />;
}

export function ChatMessageAction({ label, className, children, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Button variant="ghost" size="icon-xs" aria-label={label} className={className} {...props}>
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
  return <View className={cn("mx-auto w-full max-w-3xl bg-surface-1 pt-4 pb-2", className)} {...props} />;
}

export interface ChatComposerProps extends React.ComponentProps<typeof View> {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  /** stacked (new chat): text on top, toolbar under it. inline (in a thread): one row with send at its end. */
  layout?: "stacked" | "inline";
  running?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  label?: string;
  sendLabel?: string;
  stopLabel?: string;
  /** Above the text: attached files (ChatAttachment) or active tools. */
  header?: React.ReactNode;
  /** "hidden" shows the send button only once there is text, filled with the brand colour (see web). */
  sendWhenEmpty?: "disabled" | "hidden";
}

/** The prompt box. The send button sends (on phones Return adds a line, as in messaging apps); it grows up to 18rem. */
export function ChatComposer({
  value,
  onValueChange,
  onSubmit,
  placeholder = "How can I help you today?",
  layout = "stacked",
  running = false,
  onStop,
  disabled = false,
  leading,
  trailing,
  header,
  sendWhenEmpty = "disabled",
  label,
  sendLabel = "Send message",
  stopLabel = "Stop",
  className,
  style,
  ...props
}: ChatComposerProps) {
  const canSend = value.trim().length > 0 && !disabled && !running;
  const fontFamily = useFontFamily("sans");
  const inline = layout === "inline";
  const inputRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const sentAt = React.useRef(0);
  const submit = () => {
    sentAt.current = Date.now();
    onSubmit(value);
  };
  // iOS applies a pending autocorrection the moment send is tapped, after onSubmit and before the app's cleared value
  // renders, and reports it as a change: the sent text came back. Changes in that moment are dropped, and once the app
  // has emptied the field the native text is cleared to match.
  const change = (text: string) => {
    if (Platform.OS === "ios" && Date.now() - sentAt.current < 400) return;
    onValueChange(text);
  };
  React.useEffect(() => {
    if (Platform.OS === "ios" && value === "" && Date.now() - sentAt.current < 400) inputRef.current?.clear();
  }, [value]);
  const input = (
    <TextInput
      ref={inputRef}
      multiline
      value={value}
      editable={!disabled}
      aria-label={label ?? placeholder}
      placeholder={placeholder}
      onChangeText={change}
      submitBehavior="newline"
      // One line when empty (react-native-web renders two rows by default); it grows with the text.
      numberOfLines={1}
      // 54px tall when stacked (not on the Tailwind 3 spacing scale; web: min-h-13.5).
      // iOS gives a multiline field a 5pt top inset; inline it would sit the text below the buttons beside it.
      style={[fontFamily ? { fontFamily } : undefined, inline ? (Platform.OS === "ios" ? { paddingTop: 0, paddingBottom: 0 } : undefined) : { minHeight: 54 }]}
      className={cn(
        "max-h-72 px-2 text-message text-on-surface placeholder:text-on-surface-subtlest web:outline-none",
        inline ? "min-w-0 flex-1 self-center" : "w-full pt-1",
      )}
    />
  );
  const send = running ? (
    <Button variant="ghost" size="icon-sm" aria-label={stopLabel} onPress={onStop}>
      <Icon as={SquareIcon} className="size-icon-sm fill-current text-on-surface" />
    </Button>
  ) : sendWhenEmpty === "hidden" && !canSend ? null : sendWhenEmpty === "hidden" ? (
    <Button variant="primary" size="icon-sm" aria-label={sendLabel} onPress={submit}>
      <Icon as={ArrowUpIcon} className="size-icon-lg text-on-brand" />
    </Button>
  ) : (
    <Button variant="ghost" size="icon-sm" aria-label={sendLabel} disabled={!canSend} onPress={() => canSend && submit()}>
      <Icon as={ArrowUpIcon} className={cn("size-icon-lg", canSend ? "text-on-surface" : "text-on-disabled")} />
    </Button>
  );
  return (
    <View
      className={cn(
        "w-full rounded-xl border border-line bg-surface-popover shadow-float",
        inline ? "min-h-7 flex-row items-end gap-1" : "gap-1",
        disabled && "bg-disabled",
        className,
      )}
      // 7px + the 1px border = the web's 8px padding inside a ring (React Native has no outside ring).
      style={[{ padding: 7 }, style]}
      {...props}
    >
      {inline ? (
        header ? (
          <View className="min-w-0 flex-1 gap-2">
            {header}
            <View className="flex-row items-end gap-1">
              {leading}
              {input}
              {trailing}
              {send}
            </View>
          </View>
        ) : (
          <>
            {leading}
            {input}
            {trailing}
            {send}
          </>
        )
      ) : (
        <>
          {header}
          {input}
          {/* mt-px: 5px from the text in all (web: gap-1.25; Tailwind 3 has no 1.25). */}
          <View className="mt-px flex-row items-center gap-1">
            {leading}
            <View className="ml-auto flex-row items-center gap-0.5">
              {trailing}
              {send}
            </View>
          </View>
        </>
      )}
    </View>
  );
}

/** An attached file above the composer text: name, detail and a remove button (see web). */
export function ChatAttachment({
  name,
  detail,
  onRemove,
  removeLabel = "Remove",
  className,
  ...props
}: React.ComponentProps<typeof View> & { name: string; detail?: string; onRemove?: () => void; removeLabel?: string }) {
  return (
    <View className={cn("max-w-full flex-row items-center gap-2 self-start rounded-lg border border-line bg-surface-1 py-1.5 pr-1 pl-3", className)} {...props}>
      <View className="min-w-0 shrink">
        <Text numberOfLines={1} className="text-caption text-on-surface">{name}</Text>
        {detail ? <Text className="text-footnote text-on-surface-subtle">{detail}</Text> : null}
      </View>
      {onRemove ? (
        <Button variant="ghost" size="icon-xs" aria-label={`${removeLabel}: ${name}`} onPress={onRemove}>
          <Icon as={XIcon} className="text-on-surface" />
        </Button>
      ) : null}
    </View>
  );
}

/** An icon button in the composer toolbar (attach, dictation). */
export function ChatComposerButton({ className, children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="ghost" size="icon-sm" className={className} {...props}>
      <TextClassContext.Provider value="size-icon-lg text-on-surface">{children as React.ReactNode}</TextClassContext.Provider>
    </Button>
  );
}

/** The row under the composer: project and model pickers, or small tools with the disclaimer between them. */
export function ChatComposerBar({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("mt-2 flex-row items-center gap-1", className)} {...props} />;
}

/** New chat: a greeting with the composer centred under it. */
export function ChatEmpty({ icon, title, className, children, ...props }: React.ComponentProps<typeof View> & { icon?: React.ReactNode; title: React.ReactNode }) {
  return (
    <View className={cn("grow items-center justify-center px-4", className)} {...props}>
      {/* 656px (web: max-w-164; not on the Tailwind 3 spacing scale). */}
      <View className="mx-auto w-full" style={{ maxWidth: 656 }}>
        <View className="mb-6 flex-row items-center justify-center gap-2.5">
          <TextClassContext.Provider value="size-8 text-on-surface-mark">{icon}</TextClassContext.Provider>
          <Text role="heading" className="font-heading text-heading-lg font-normal sm:text-display-sm">
            {title}
          </Text>
        </View>
        {children}
      </View>
    </View>
  );
}

export function ChatDisclaimer({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn("text-center text-footnote text-on-surface-subtle", className)} {...props} />;
}
