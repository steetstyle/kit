import {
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
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyIcon, PlusIcon, SparkleIcon, ThumbsUpIcon } from "lucide-react";
import * as React from "react";
import { expect, fn, userEvent, within } from "storybook/test";

const meta = { title: "Components/Chat" } satisfies Meta;
export default meta;

export const Messages: StoryObj = {
  render: () => (
    <div className="flex h-dvh flex-col bg-surface-2">
      <ChatThread aria-label="Sohbet">
        <ChatMessage from="user">
          <ChatMessageContent>Siparişim nerede?</ChatMessageContent>
        </ChatMessage>
        <ChatMessage from="assistant">
          <ChatMessageContent>Son siparişiniz kargoda; yarın İzmir'e ulaşacak.</ChatMessageContent>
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
          <ChatTyping label="Yanıt yazılıyor" />
        </ChatMessage>
      </ChatThread>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("log", { name: "Sohbet" })).toBeVisible();
    await expect(canvas.getByRole("status", { name: "Yanıt yazılıyor" })).toBeInTheDocument();
    const copy = canvas.getByRole("button", { name: "Kopyala" });
    copy.focus();
    await expect(copy).toHaveFocus();
  },
};

function ComposerDemo({
  onSubmit,
  running = false,
  disabled = false,
  layout,
}: {
  onSubmit: (v: string) => void;
  running?: boolean;
  disabled?: boolean;
  layout?: "stacked" | "inline";
}) {
  const [value, setValue] = React.useState("");
  return (
    <ChatComposer
      layout={layout}
      value={value}
      onValueChange={setValue}
      onSubmit={(v) => {
        onSubmit(v);
        setValue("");
      }}
      running={running}
      onStop={fn()}
      disabled={disabled}
      placeholder="Size nasıl yardımcı olabilirim?"
      sendLabel="Mesajı gönder"
      stopLabel="Durdur"
      leading={
        <ChatComposerButton aria-label="Dosya ekle">
          <PlusIcon />
        </ChatComposerButton>
      }
    />
  );
}

const submitted = fn();

export const Composer: StoryObj = {
  render: () => (
    <div className="flex max-w-3xl flex-col gap-6">
      <ComposerDemo onSubmit={submitted} />
      <ComposerDemo onSubmit={fn()} running />
      <ComposerDemo onSubmit={fn()} disabled />
      <div>
        <ComposerDemo onSubmit={fn()} layout="inline" />
        <ChatComposerBar>
          <ChatDisclaimer className="grow">Kit yapay zekâdır ve hata yapabilir.</ChatDisclaimer>
        </ChatComposerBar>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [box] = canvas.getAllByRole("textbox", { name: "Size nasıl yardımcı olabilirim?" });
    const [send] = canvas.getAllByRole("button", { name: "Mesajı gönder" });
    await expect(send).toBeDisabled();
    await userEvent.type(box, "Merhaba{Shift>}{Enter}{/Shift}ikinci satır");
    await expect(box).toHaveValue("Merhaba\nikinci satır");
    await expect(send).toBeEnabled();
    await userEvent.keyboard("{Enter}");
    await expect(submitted).toHaveBeenCalledWith("Merhaba\nikinci satır");
    await expect(box).toHaveValue("");
    await expect(canvas.getByRole("button", { name: "Durdur" })).toBeEnabled();
    await expect(canvas.getAllByRole("textbox")[2]).toBeDisabled();
    // The inline layout keeps the text and the send button on one row: 8px padding + the button (44px in compact density).
    // kit-allow: DOM query selector, not a class
    const inline = canvasElement.querySelector('[data-layout="inline"]')!;
    const sendInline = within(inline as HTMLElement).getByRole("button", { name: "Mesajı gönder" });
    await expect(inline.getBoundingClientRect().height).toBe(sendInline.getBoundingClientRect().height + 16);
  },
};

export const Empty: StoryObj = {
  name: "New chat",
  render: () => (
    <div className="flex h-dvh flex-col bg-surface-2">
      <ChatEmpty icon={<SparkleIcon className="fill-current" />} title="Günaydın, Şule">
        <ComposerDemo onSubmit={fn()} />
      </ChatEmpty>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { level: 1, name: "Günaydın, Şule" })).toBeVisible();
  },
};
