import { A2uiSurface, Markdown } from "@kit/a2ui/web";
import {
  Button,
  ChatComposerBar,
  ChatDisclaimer,
  ChatFooter,
  ChatMessage,
  ChatMessageAction,
  ChatMessageActions,
  ChatMessageContent,
  ChatThread,
  ChatTyping,
} from "@kit/ui";
import { CopyIcon, MicIcon, PencilIcon, PlusIcon, RefreshCwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import type * as React from "react";
import type { DemoChat } from "../../shared/use-demo-chat";
import { ModelPicker } from "./model-picker";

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
        <ChatComposerBar className="gap-0.5">
          <ChatMessageAction label="Dosya ekle" className="text-on-surface">
            <PlusIcon />
          </ChatMessageAction>
          <ChatMessageAction label="Dikte et" className="text-on-surface">
            <MicIcon />
          </ChatMessageAction>
          <ChatDisclaimer className="grow">Kit yapay zekâdır ve hata yapabilir.</ChatDisclaimer>
          <ModelPicker size="xs" />
          <Button variant="ghost" size="xs" className="text-footnote">
            Otomatik
          </Button>
        </ChatComposerBar>
      </ChatFooter>
    </ChatThread>
  );
}
