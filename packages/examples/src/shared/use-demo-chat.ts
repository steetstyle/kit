// Chat state for the examples: turns, a streaming reply and one A2UI processor shared by all surfaces of the conversation.
import { MessageProcessor, type ActionMessage, type RendererMessage } from "@kit/a2ui/core";
import * as React from "react";
import { conversationTurns, replyTo, replyToAction, sampleConversation, type DemoReply, type DemoTurn } from "./chat-demo";

export interface DemoChat {
  turns: DemoTurn[];
  processor: MessageProcessor;
  draft: string;
  setDraft: (v: string) => void;
  send: (text: string) => void;
  stop: () => void;
  running: boolean;
  /** Messages the surfaces sent to the agent (actions, errors), newest last. */
  outbox: RendererMessage[];
  reset: () => void;
  /** Shows a saved conversation: 0 is the sample with A2UI cards, the others are short text exchanges. */
  open: (conversation: number) => void;
}

export interface DemoChatOptions {
  /** Start from a finished conversation instead of the empty "new chat" screen. */
  history?: boolean;
  /** Show replies at once (tests, screenshots) instead of streaming them word by word. */
  instant?: boolean;
}

export function useDemoChat({ history = false, instant = false }: DemoChatOptions = {}): DemoChat {
  const [outbox, setOutbox] = React.useState<RendererMessage[]>([]);
  const replyRef = React.useRef<(r: DemoReply) => void>(() => {});
  const processor = React.useMemo(
    () =>
      new MessageProcessor({
        locale: "tr-TR",
        openUrl: (url) => globalThis.open?.(url, "_blank", "noopener,noreferrer"),
        onMessage: (m) => {
          setOutbox((o) => [...o, m]);
          if ("action" in m) {
            const r = replyToAction(m as ActionMessage);
            if (r) replyRef.current(r);
          }
        },
      }),
    [],
  );
  // The sample's surfaces go into the processor once; opening it again reuses them.
  const sampleTurns = React.useRef<DemoTurn[] | null>(null);
  const loadSample = React.useCallback(() => {
    if (!sampleTurns.current) {
      const sample = sampleConversation();
      processor.process(sample.messages);
      sampleTurns.current = sample.turns;
    }
    return sampleTurns.current;
  }, [processor]);
  const initial = React.useMemo(() => (history ? loadSample() : []), [history, loadSample]);
  const [turns, setTurns] = React.useState<DemoTurn[]>(initial);
  const [draft, setDraft] = React.useState("");
  const [running, setRunning] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = React.useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setRunning(false);
  }, []);

  const reply = React.useCallback(
    (r: DemoReply) => {
      const id = `a${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
      const finish = () => {
        if (r.a2ui) processor.process(r.a2ui.messages);
        setTurns((t) => t.map((x) => (x.id === id ? { ...x, text: r.text, surfaceId: r.a2ui?.surfaceId } : x)));
        stop();
      };
      setRunning(true);
      setTurns((t) => [...t, { id, from: "assistant", text: "" }]);
      if (instant) return finish();
      const words = r.text.split(/(\s+)/);
      let n = 0;
      timer.current = setInterval(() => {
        n += 2;
        if (n >= words.length) return finish();
        setTurns((t) => t.map((x) => (x.id === id ? { ...x, text: words.slice(0, n).join("") } : x)));
      }, 40);
    },
    [instant, processor, stop],
  );
  replyRef.current = reply;

  const send = React.useCallback(
    (text: string) => {
      const value = text.trim();
      if (!value) return;
      setTurns((t) => [...t, { id: `u${Date.now()}`, from: "user", text: value }]);
      setDraft("");
      reply(replyTo(value));
    },
    [reply],
  );

  React.useEffect(() => stop, [stop]);
  const reset = React.useCallback(() => {
    stop();
    setTurns([]);
  }, [stop]);
  const open = React.useCallback(
    (conversation: number) => {
      stop();
      setTurns(conversation === 0 ? loadSample() : conversationTurns(conversation));
    },
    [stop, loadSample],
  );
  return { turns, processor, draft, setDraft, send, stop, running, outbox, reset, open };
}
