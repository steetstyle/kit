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
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyIcon, PlusIcon, SparkleIcon, ThumbsUpIcon } from "lucide-react";
import * as React from "react";
import { expect, fn, userEvent, within } from "storybook/test";

const meta = {
  title: "Components/Data/Chat",
  // Each story fills the viewport; the Overview gives each case a fixed frame instead.
  decorators: [(Story) => <div className="h-dvh">{Story()}</div>],
} satisfies Meta;
export default meta;

/** Every chat case on one page, each in a phone-height frame. */
export const Overview: StoryObj = {
  decorators: [(Story) => <div>{Story()}</div>],
  render: () => (
    <div className="flex flex-col gap-10">
      {CASES.map(([label, story]) => (
        <div key={label} role="group" aria-label={label} className="flex flex-col gap-3">
          <h2 className="text-label text-on-surface-subtle">{label}</h2>
          <div className="h-160 overflow-hidden rounded-md border border-line">
            <Case story={story} />
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Messages: StoryObj = {
  render: () => (
    <div className="flex h-full min-h-0 flex-col bg-surface-2">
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

export const Attachment: StoryObj = {
  render: function Render() {
    const [files, setFiles] = React.useState(["fatura-aralık.pdf", "stok-sayımı-şubat.xlsx"]);
    const [value, setValue] = React.useState("");
    return (
      <div className="max-w-192">
        <ChatComposer
          value={value}
          onValueChange={setValue}
          onSubmit={() => {}}
          sendWhenEmpty="hidden"
          placeholder="Size nasıl yardımcı olabilirim?"
          sendLabel="Mesajı gönder"
          header={
            <div className="flex flex-wrap gap-2 px-1 pt-1">
              {files.map((f) => (
                <ChatAttachment key={f} name={f} detail={f.endsWith(".pdf") ? "PDF · 248 KB" : "XLSX · 31 KB"} removeLabel="Kaldır" onRemove={() => setFiles((c) => c.filter((x) => x !== f))} />
              ))}
            </div>
          }
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("PDF · 248 KB")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Mesajı gönder" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Kaldır: fatura-aralık.pdf" }));
    await expect(canvas.queryByText("fatura-aralık.pdf")).toBeNull();
    await userEvent.type(canvas.getByRole("textbox"), "Özetle");
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeEnabled();
  },
};

export const Empty: StoryObj = {
  name: "New chat",
  render: () => (
    <div className="flex h-full min-h-0 flex-col bg-surface-2">
      <ChatEmpty icon={<SparkleIcon className="fill-current" />} title="Günaydın, Şule">
        <ComposerDemo onSubmit={fn()} />
      </ChatEmpty>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { level: 1, name: "Günaydın, Şule" })).toBeVisible();
  },
};

const CASES: [string, StoryObj][] = [
  ["Messages", Messages],
  ["Composer", Composer],
  ["Attachment", Attachment],
  ["New chat", Empty],
];

/** Renders a story as its own component, so its hooks belong to it. */
function Case({ story }: { story: StoryObj }) {
  return <>{story.render?.({}, {} as never)}</>;
}
