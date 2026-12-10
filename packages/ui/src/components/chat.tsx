"use client";

import { ArrowUpIcon, SquareIcon, XIcon } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/utils";
import { Button } from "./button";

type From = "user" | "assistant";
const MessageContext = React.createContext<From>("assistant");

/**
 * The scrolling conversation. Messages are announced politely as they arrive (role="log").
 * Put ChatMessage items inside, and ChatComposer in ChatFooter below it.
 */
export function ChatThread({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="chat-thread" role="log" aria-live="polite" className={cn("flex min-h-0 grow flex-col overflow-y-auto px-3 pt-3", className)} {...props}>
      {children}
    </div>
  );
}

/** One turn. The user's text sits in a bubble on the right; the assistant's reply is plain reading text. */
export function ChatMessage({ from, className, children, ...props }: React.ComponentProps<"div"> & { from: From }) {
  return (
    <MessageContext.Provider value={from}>
      <div
        data-slot="chat-message"
        data-from={from}
        className={cn("group/message relative mx-auto flex w-full max-w-3xl flex-col px-4", from === "user" ? "items-end pt-6" : "items-stretch pt-2", className)}
        {...props}
      >
        {children}
      </div>
    </MessageContext.Provider>
  );
}

export function ChatMessageContent({ className, ...props }: React.ComponentProps<"div">) {
  const from = React.useContext(MessageContext);
  return (
    <div
      data-slot="chat-message-content"
      className={cn(
        "break-words text-on-surface",
        from === "user" ? "max-w-17/20 rounded-xl bg-surface-3 px-4 py-3 text-message whitespace-pre-wrap" : "pl-1 text-reading sm:pr-14",
        className,
      )}
      {...props}
    />
  );
}

/** Copy, retry, rate … under a message, 8px below it. */
export function ChatMessageActions({ className, ...props }: React.ComponentProps<"div">) {
  const from = React.useContext(MessageContext);
  return (
    <div
      data-slot="chat-message-actions"
      className={cn(
        "mt-2 flex items-center",
        from === "assistant" ? "-ml-0.5" : "justify-end",
        className,
      )}
      {...props}
    />
  );
}

export function ChatMessageAction({ label, className, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <Button variant="ghost" size="icon-xs" aria-label={label} title={label} className={cn("text-on-surface-subtle hover:text-on-surface", className)} {...props} />
  );
}

/** "Thinking…": three dots that pulse; the label is read by screen readers. */
export function ChatTyping({ label = "Thinking", className }: { label?: string; className?: string }) {
  return (
    <div data-slot="chat-typing" role="status" aria-label={label} className={cn("flex h-control-sm items-center gap-1 text-on-surface-subtle", className)}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="size-1.5 animate-pulse rounded-full bg-current" style={{ animationDelay: `${i * 150}ms` }} />
      ))}
    </div>
  );
}

/** Keeps the composer at the bottom of the thread, fading the messages that scroll under it. */
export function ChatFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-footer"
      className={cn("sticky bottom-0 mx-auto mt-auto w-full max-w-3xl bg-linear-to-b from-transparent via-surface-1 to-surface-1 pt-4 pb-2", className)}
      {...props}
    />
  );
}

export interface ChatComposerProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  /**
   * stacked (new chat): the text on top, a toolbar row under it with `leading` on the left and `trailing` + send on the right.
   * inline (in a thread): one row, the text with the send button at its end.
   */
  layout?: "stacked" | "inline";
  /** The assistant is answering: the send button becomes a stop button. */
  running?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  /** Left of the toolbar: attach (+) button. */
  leading?: React.ReactNode;
  /** Right of the toolbar, before send: dictation, model picker. */
  trailing?: React.ReactNode;
  /** Above the text: attached files (ChatAttachment) or active tools. */
  header?: React.ReactNode;
  /**
   * "disabled" keeps a dimmed send button while the box is empty; "hidden" shows it only once there is text (as on
   * the reference app), filled with the brand colour.
   */
  sendWhenEmpty?: "disabled" | "hidden";
  /** Name of the text box for screen readers (defaults to the placeholder). */
  label?: string;
  sendLabel?: string;
  stopLabel?: string;
}

/** The prompt box: Enter sends, Shift+Enter adds a line, the box grows up to 18rem. */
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
  ...props
}: ChatComposerProps) {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  // Grow with the text; measure again when the width changes (the first layout can run before the box has its width).
  const fit = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);
  React.useLayoutEffect(fit, [value, fit]);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== width) {
        width = el.clientWidth;
        fit();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit]);
  const canSend = value.trim().length > 0 && !disabled && !running;
  const submit = () => {
    if (canSend) onSubmit(value);
  };
  const inline = layout === "inline";
  const textarea = (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      disabled={disabled}
      aria-label={label ?? placeholder}
      placeholder={placeholder}
      onChange={(e) => onValueChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault();
          submit();
        }
      }}
      className={cn(
        "block max-h-72 resize-none bg-transparent px-2 text-message text-on-surface outline-none placeholder:text-on-surface-subtlest disabled:text-on-disabled",
        inline ? "min-w-0 flex-1 self-center" : "min-h-13.5 w-full pt-1",
      )}
    />
  );
  const send = running ? (
    <Button type="button" variant="ghost" size="icon-sm" aria-label={stopLabel} onClick={onStop}>
      <SquareIcon className="size-icon-sm fill-current" />
    </Button>
  ) : sendWhenEmpty === "hidden" && !canSend ? null : (
    <Button type="submit" variant={sendWhenEmpty === "hidden" ? "primary" : "ghost"} size="icon-sm" aria-label={sendLabel} disabled={!canSend}>
      <ArrowUpIcon className="size-icon-lg" />
    </Button>
  );
  return (
    <form
      data-slot="chat-composer"
      data-layout={layout}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className={cn(
        "flex w-full rounded-xl bg-surface-popover p-2 shadow-float ring-1 ring-line has-focus-visible:ring-line-focus",
        inline ? "min-h-7 items-end gap-1" : "flex-col gap-1.25",
        disabled && "bg-disabled",
        className,
      )}
      {...props}
    >
      {inline ? (
        header ? (
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {header}
            <div className="flex items-end gap-1">
              {leading}
              {textarea}
              {trailing}
              {send}
            </div>
          </div>
        ) : (
          <>
            {leading}
            {textarea}
            {trailing}
            {send}
          </>
        )
      ) : (
        <>
          {header}
          {textarea}
          <div className="flex items-center gap-1">
            {leading}
            <div className="ml-auto flex items-center gap-0.5">
              {trailing}
              {send}
            </div>
          </div>
        </>
      )}
    </form>
  );
}

/** An attached file above the composer text: name, detail ("PDF · 240 KB") and a remove button. */
export function ChatAttachment({
  name,
  detail,
  onRemove,
  removeLabel = "Remove",
  className,
  ...props
}: React.ComponentProps<"div"> & { name: string; detail?: string; onRemove?: () => void; removeLabel?: string }) {
  return (
    <div data-slot="chat-attachment" className={cn("flex w-fit max-w-full items-center gap-2 rounded-lg border border-line bg-surface-1 py-1.5 pr-1 pl-3", className)} {...props}>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-caption text-on-surface">{name}</span>
        {detail ? <span className="text-footnote text-on-surface-subtle">{detail}</span> : null}
      </div>
      {onRemove ? (
        <Button type="button" variant="ghost" size="icon-xs" aria-label={`${removeLabel}: ${name}`} onClick={onRemove}>
          <XIcon />
        </Button>
      ) : null}
    </div>
  );
}

/** An icon button in the composer toolbar (attach, dictation). */
export function ChatComposerButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button type="button" variant="ghost" size="icon-sm" className={cn("[&_svg:not([class*='size-'])]:size-icon-lg", className)} {...props} />;
}

/** The row under the composer: project and model pickers, or small tools with the disclaimer between them. */
export function ChatComposerBar({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="chat-composer-bar" className={cn("mt-2 flex items-center gap-1", className)} {...props} />;
}

/** New chat: a greeting with the composer centred under it. */
export function ChatEmpty({ icon, title, className, children, ...props }: React.ComponentProps<"div"> & { icon?: React.ReactNode; title: React.ReactNode }) {
  return (
    <div data-slot="chat-empty" className={cn("flex grow flex-col items-center justify-center px-4", className)} {...props}>
      <div className="mx-auto flex w-full max-w-164 flex-col items-stretch">
        <h1 className="mb-6 flex items-center justify-center gap-2.5 font-heading text-heading-lg font-normal text-on-surface sm:text-display-sm [&_svg]:size-8 [&_svg]:text-on-surface-mark">
          {icon}
          <span>{title}</span>
        </h1>
        {children}
      </div>
    </div>
  );
}

export function ChatDisclaimer({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="chat-disclaimer" className={cn("text-center text-footnote text-on-surface-subtle", className)} {...props} />;
}
