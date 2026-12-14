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
} from "@kit/ui";
import { CopyIcon, PlusIcon, SparkleIcon, ThumbsUpIcon } from "lucide-react";
import * as React from "react";
import type { WebCaseSet } from "../../shared/catalog";
import { CHAT_FILES, CHAT_TEXT } from "../../shared/chat-demo";

/** A phone-height frame, so a thread or an empty chat has room to scroll and centre. */
const frame = "flex h-160 min-h-0 flex-col overflow-hidden rounded-md border border-line bg-surface-2";

function ComposerDemo({ running = false, disabled = false, layout }: { running?: boolean; disabled?: boolean; layout?: "stacked" | "inline" }) {
  const [value, setValue] = React.useState("");
  const [sent, setSent] = React.useState<string | null>(null);
  return (
    <div className="flex flex-col gap-2">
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
            <PlusIcon />
          </ChatComposerButton>
        }
      />
      {sent ? <p className="text-caption text-on-surface-subtle">{`${CHAT_TEXT.sent}: ${sent}`}</p> : null}
    </div>
  );
}

function AttachmentDemo() {
  const [files, setFiles] = React.useState(CHAT_FILES.map((f) => f.name));
  const [value, setValue] = React.useState("");
  return (
    <div className="max-w-192">
      <ChatComposer
        value={value}
        onValueChange={setValue}
        onSubmit={() => setValue("")}
        sendWhenEmpty="hidden"
        placeholder={CHAT_TEXT.placeholder}
        sendLabel={CHAT_TEXT.send}
        header={
          <div className="flex flex-wrap gap-2 px-1 pt-1">
            {CHAT_FILES.filter((f) => files.includes(f.name)).map((f) => (
              <ChatAttachment key={f.name} name={f.name} detail={f.detail} removeLabel="Kaldır" onRemove={() => setFiles((c) => c.filter((x) => x !== f.name))} />
            ))}
          </div>
        }
      />
    </div>
  );
}

export const chat: WebCaseSet<"chat"> = {
  Messages: () => (
    <div className={frame}>
      <ChatThread aria-label="Sohbet">
        <ChatMessage from="user">
          <ChatMessageContent>{CHAT_TEXT.question}</ChatMessageContent>
        </ChatMessage>
        <ChatMessage from="assistant">
          <ChatMessageContent>{CHAT_TEXT.answer}</ChatMessageContent>
          <ChatMessageActions>
            <ChatMessageAction label="Kopyala">
              <CopyIcon />
            </ChatMessageAction>
            <ChatMessageAction label="İyi yanıt">
              <ThumbsUpIcon />
            </ChatMessageAction>
          </ChatMessageActions>
        </ChatMessage>
        <ChatMessage from="assistant">
          <ChatTyping label={CHAT_TEXT.typing} />
        </ChatMessage>
      </ChatThread>
    </div>
  ),
  Composer: () => (
    <div className="flex max-w-3xl flex-col gap-6">
      <ComposerDemo />
      <ComposerDemo running />
      <ComposerDemo disabled />
      <div>
        <ComposerDemo layout="inline" />
        <ChatComposerBar>
          <ChatDisclaimer className="grow">{CHAT_TEXT.disclaimer}</ChatDisclaimer>
        </ChatComposerBar>
      </div>
    </div>
  ),
  Attachment: () => <AttachmentDemo />,
  NewChat: () => (
    <div className={frame}>
      <ChatEmpty icon={<SparkleIcon className="fill-current" />} title={CHAT_TEXT.greeting}>
        <ComposerDemo />
      </ChatEmpty>
    </div>
  ),
};
