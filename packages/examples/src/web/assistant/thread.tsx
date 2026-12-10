import { A2uiSurface, Markdown } from "@kit/a2ui/web";
import {
  ChatFooter,
  ChatMessage,
  ChatMessageAction,
  ChatMessageActions,
  ChatMessageContent,
  ChatThread,
  ChatTyping,
} from "@kit/ui";
import { CopyIcon, PencilIcon, RefreshCwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import type * as React from "react";
import type { DemoChat } from "../../shared/use-demo-chat";

/** An open conversation: messages with their actions, the inline composer and the bar under it. */
export function Thread({ chat, composer }: { chat: DemoChat; composer: React.ReactNode }) {
  const copy = (text: string) => navigator.clipboard?.writeText(text);
  return (
    <ChatThread aria-label="Sohbet">
      {chat.turns.map((t, i) => (
        <ChatMessage key={t.id} from={t.from}>
          {t.from === "user" ? (
            <ChatMessageContent>{t.text}</ChatMessageContent>
          ) : (
            <ChatMessageContent className="flex flex-col gap-3">
              {t.text ? <Markdown text={t.text} /> : <ChatTyping label="Yanıt yazılıyor" />}
              {t.surfaceId ? <A2uiSurface processor={chat.processor} surfaceId={t.surfaceId} className="max-w-md font-sans" /> : null}
            </ChatMessageContent>
          )}
          {t.from === "user" ? (
            <ChatMessageActions>
              <span className="mr-1.5 text-caption text-on-surface-subtle">Şimdi</span>
              <ChatMessageAction label="Kopyala" onClick={() => copy(t.text)}>
                <CopyIcon />
              </ChatMessageAction>
              <ChatMessageAction label="Düzenle" onClick={() => chat.setDraft(t.text)}>
                <PencilIcon />
              </ChatMessageAction>
            </ChatMessageActions>
          ) : t.text && !(chat.running && i === chat.turns.length - 1) ? (
            <ChatMessageActions>
              <ChatMessageAction label="Kopyala" onClick={() => copy(t.text)}>
                <CopyIcon />
              </ChatMessageAction>
              <ChatMessageAction label="İyi yanıt">
                <ThumbsUpIcon />
              </ChatMessageAction>
              <ChatMessageAction label="Kötü yanıt">
                <ThumbsDownIcon />
              </ChatMessageAction>
              <ChatMessageAction label="Yeniden dene">
                <RefreshCwIcon />
              </ChatMessageAction>
            </ChatMessageActions>
          ) : null}
        </ChatMessage>
      ))}
      <ChatFooter>
        {composer}
      </ChatFooter>
    </ChatThread>
  );
}
