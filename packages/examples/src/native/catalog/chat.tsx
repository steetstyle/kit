import {
  ChatAttachment,
  ChatComposer,
  ChatComposerBar,
  ChatComposerButton,
  ChatDisclaimer,
  ChatEmpty,
  ChatMessage,
  ChatMessageAction,
  ChatMessageActions,
  ChatMessageContent,
  ChatThread,
  ChatTyping,
  Icon,
  Text,
} from "@kit/ui-native";
import { CopyIcon, PlusIcon, SparkleIcon, ThumbsUpIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";
import { CHAT_FILES, CHAT_TEXT } from "../../shared/chat-demo";

/** A fixed-height frame, so a thread or an empty chat has room to scroll and centre inside the catalog page. */
const frame = "h-96 overflow-hidden rounded-md border border-line bg-surface-2";

function ComposerDemo({ running = false, disabled = false, layout }: { running?: boolean; disabled?: boolean; layout?: "stacked" | "inline" }) {
  const [value, setValue] = React.useState("");
  const [sent, setSent] = React.useState<string | null>(null);
  return (
    <View className="gap-2">
      <ChatComposer
        layout={layout}
        value={value}
        onValueChange={setValue}
        onSubmit={(v) => {
          setSent(v);
          setValue("");
        }}
        running={running}
        onStop={() => {}}
        disabled={disabled}
        placeholder={CHAT_TEXT.placeholder}
        sendLabel={CHAT_TEXT.send}
        stopLabel={CHAT_TEXT.stop}
        leading={
          <ChatComposerButton aria-label="Dosya ekle">
            <Icon as={PlusIcon} />
          </ChatComposerButton>
        }
      />
      {sent ? <Text className="text-caption text-on-surface-subtle">{`${CHAT_TEXT.sent}: ${sent}`}</Text> : null}
    </View>
  );
}

function AttachmentDemo() {
  const [files, setFiles] = React.useState(CHAT_FILES.map((f) => f.name));
  const [value, setValue] = React.useState("");
  return (
    <ChatComposer
      value={value}
      onValueChange={setValue}
      onSubmit={() => setValue("")}
      sendWhenEmpty="hidden"
      placeholder={CHAT_TEXT.placeholder}
      sendLabel={CHAT_TEXT.send}
      header={
        <View className="flex-row flex-wrap gap-2 px-1 pt-1">
          {CHAT_FILES.filter((f) => files.includes(f.name)).map((f) => (
            <ChatAttachment key={f.name} name={f.name} detail={f.detail} removeLabel="Kaldır" onRemove={() => setFiles((c) => c.filter((x) => x !== f.name))} />
          ))}
        </View>
      }
    />
  );
}

export const chat: NativeCases<"chat"> = {
  Messages: () => (
    <View className={frame}>
      <ChatThread aria-label="Sohbet">
        <ChatMessage from="user">
          <ChatMessageContent>{CHAT_TEXT.question}</ChatMessageContent>
        </ChatMessage>
        <ChatMessage from="assistant">
          <ChatMessageContent>{CHAT_TEXT.answer}</ChatMessageContent>
          <ChatMessageActions>
            <ChatMessageAction label="Kopyala">
              <Icon as={CopyIcon} />
            </ChatMessageAction>
            <ChatMessageAction label="İyi yanıt">
              <Icon as={ThumbsUpIcon} />
            </ChatMessageAction>
          </ChatMessageActions>
        </ChatMessage>
        <ChatMessage from="assistant">
          <ChatTyping label={CHAT_TEXT.typing} />
        </ChatMessage>
      </ChatThread>
    </View>
  ),
  Composer: () => (
    <View className="gap-6">
      <ComposerDemo />
      <ComposerDemo running />
      <ComposerDemo disabled />
      <View>
        <ComposerDemo layout="inline" />
        <ChatComposerBar>
          <ChatDisclaimer className="grow">{CHAT_TEXT.disclaimer}</ChatDisclaimer>
        </ChatComposerBar>
      </View>
    </View>
  ),
  Attachment: () => <AttachmentDemo />,
  NewChat: () => (
    <View className={frame}>
      <ChatEmpty icon={<Icon as={SparkleIcon} />} title={CHAT_TEXT.greeting}>
        <ComposerDemo />
      </ChatEmpty>
    </View>
  ),
};
