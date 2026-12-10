import { A2uiSurface, Markdown } from "@kit/a2ui/native";
import {
  Button,
  ChatFooter,
  ChatMessage,
  ChatMessageAction,
  ChatMessageActions,
  ChatMessageContent,
  ChatThread,
  ChatTyping,
  Icon,
  Text,
} from "@kit/ui-native";
import { CopyIcon, PencilIcon, RefreshCwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react-native";
import type * as React from "react";
import type { DemoChat } from "../../shared/use-demo-chat";

/** An open conversation: messages with their actions, the inline composer and the bar under it. */
export function Thread({ chat, composer }: { chat: DemoChat; composer: React.ReactNode }) {
  return (
    <>
      <ChatThread aria-label="Sohbet">
        {chat.turns.map((t, i) => (
          <ChatMessage key={t.id} from={t.from}>
            {t.from === "user" ? (
              <ChatMessageContent>
                <Text>{t.text}</Text>
              </ChatMessageContent>
            ) : (
              <ChatMessageContent className="gap-3">
                {t.text ? <Markdown text={t.text} /> : <ChatTyping label="Yanıt yazılıyor" />}
                {t.surfaceId ? <A2uiSurface processor={chat.processor} surfaceId={t.surfaceId} className="max-w-md" /> : null}
              </ChatMessageContent>
            )}
            {t.from === "user" ? (
              <ChatMessageActions>
                <Text className="mr-1.5 text-caption text-on-surface-subtle">Şimdi</Text>
                <ChatMessageAction label="Kopyala">
                  <Icon as={CopyIcon} />
                </ChatMessageAction>
                <ChatMessageAction label="Düzenle" onPress={() => chat.setDraft(t.text)}>
                  <Icon as={PencilIcon} />
                </ChatMessageAction>
              </ChatMessageActions>
            ) : t.text && !(chat.running && i === chat.turns.length - 1) ? (
              <ChatMessageActions>
                <ChatMessageAction label="Kopyala">
                  <Icon as={CopyIcon} />
                </ChatMessageAction>
                <ChatMessageAction label="İyi yanıt">
                  <Icon as={ThumbsUpIcon} />
                </ChatMessageAction>
                <ChatMessageAction label="Kötü yanıt">
                  <Icon as={ThumbsDownIcon} />
                </ChatMessageAction>
                <ChatMessageAction label="Yeniden dene">
                  <Icon as={RefreshCwIcon} />
                </ChatMessageAction>
              </ChatMessageActions>
            ) : null}
          </ChatMessage>
        ))}
      </ChatThread>
      <ChatFooter>
        {composer}
      </ChatFooter>
    </>
  );
}
