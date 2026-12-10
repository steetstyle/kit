"use client";

import { ArrowUpIcon, SquareIcon } from "lucide-react";
import * as React from "react";
import { cn, focusRing } from "../lib/utils";
import { Button } from "./button";

type From = "user" | "assistant";
const MessageContext = React.createContext<From>("assistant");

/**
 * The scrolling conversation. Messages are announced politely as they arrive (role="log").
 * Put ChatMessage items inside, and ChatComposer in ChatFooter below it.
 */
export function ChatThread({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="chat-thread" role="log" aria-live="polite" className={cn("flex min-h-0 grow flex-col overflow-y-auto px-4 pt-12", className)} {...props}>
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
        className={cn("group/message relative mx-auto flex w-full max-w-3xl flex-col py-2", from === "user" ? "items-end gap-1" : "items-stretch", className)}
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
        from === "user" ? "max-w-4/5 rounded-xl bg-neutral-subtle px-4 py-2.5 text-reading whitespace-pre-wrap" : "text-reading",
        className,
      )}
      {...props}
    />
  );
}

/** Copy, retry, rate … under a message. Hidden until the message is hovered or focused, like the reference. */
export function ChatMessageActions({ className, ...props }: React.ComponentProps<"div">) {
  const from = React.useContext(MessageContext);
  return (
    <div
      data-slot="chat-message-actions"
      className={cn(
        "flex items-center gap-0.5 opacity-0 transition-opacity group-focus-within/message:opacity-100 group-hover/message:opacity-100",
        from === "assistant" ? "mt-2" : "-mt-px",
        className,
      )}
      {...props}
    />
  );
}

export function ChatMessageAction({ label, className, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} title={label} className={cn("rounded-sm text-on-surface-subtle hover:text-on-surface", className)} {...props} />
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
      className={cn("sticky bottom-0 mx-auto mt-auto w-full max-w-3xl bg-linear-to-b from-transparent via-surface-2 to-surface-2 pt-4 pb-2", className)}
      {...props}
    />
  );
}

export interface ChatComposerProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  /** The assistant is answering: the send button becomes a stop button. */
  running?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  /** Left of the toolbar: attach (+) button. */
  leading?: React.ReactNode;
  /** Right of the toolbar, before send: model picker. */
  trailing?: React.ReactNode;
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
  return (
    <form
      data-slot="chat-composer"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className={cn(
        "flex w-full flex-col gap-2 rounded-xl border border-line bg-surface-1 px-3.5 pt-3 pb-2.5 has-focus-visible:border-line-focus",
        disabled && "bg-disabled",
        className,
      )}
      {...props}
    >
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
        className="block max-h-72 min-h-6 w-full resize-none bg-transparent text-body-lg text-on-surface outline-none placeholder:text-on-surface-subtlest disabled:text-on-disabled"
      />
      <div className="flex items-center gap-1">
        {leading}
        <div className="ml-auto flex items-center gap-1">
          {trailing}
          {running ? (
            <Button type="button" size="icon-sm" className="rounded-sm" aria-label={stopLabel} onClick={onStop}>
              <SquareIcon className="fill-current" />
            </Button>
          ) : (
            <Button type="submit" size="icon-sm" className={cn("rounded-sm", focusRing)} aria-label={sendLabel} disabled={!canSend}>
              <ArrowUpIcon />
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}

/** A small text button in the composer toolbar (attach, model picker trigger). */
export function ChatComposerButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button type="button" variant="ghost" size="icon-sm" className={cn("rounded-sm text-on-surface-subtle hover:text-on-surface", className)} {...props} />;
}

/** New chat: a greeting with the composer centred under it. */
export function ChatEmpty({ icon, title, className, children, ...props }: React.ComponentProps<"div"> & { icon?: React.ReactNode; title: React.ReactNode }) {
  return (
    <div data-slot="chat-empty" className={cn("flex grow flex-col items-center justify-center px-4", className)} {...props}>
      <div className="mx-auto flex w-full max-w-2xl flex-col items-stretch gap-5">
        <h1 className="flex items-center justify-center gap-3 font-heading text-heading-lg font-normal text-on-surface sm:text-display sm:font-normal [&_svg]:size-7 [&_svg]:text-on-surface-brand">
          {icon}
          <span>{title}</span>
        </h1>
        {children}
      </div>
    </div>
  );
}

export function ChatDisclaimer({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="chat-disclaimer" className={cn("pt-2 text-center text-caption text-on-surface-subtlest", className)} {...props} />;
}
