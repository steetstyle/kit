import { Button, ChatComposer, ChatComposerBar, ChatComposerButton, ChatDisclaimer, ChatMessageAction } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AudioLinesIcon, ChevronDownIcon, MicIcon, PlusIcon } from "lucide-react";
import * as React from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

/**
 * The prompt box: ChatComposer with the ChatComposerBar under it, as on the reference app new-chat screen and in a thread.
 * Every state is a story; run them in each theme, mode and density from the toolbar.
 */
const meta = { title: "Patterns/Prompt box", globals: { theme: "reading", density: "compact" } } satisfies Meta;
export default meta;

interface Props {
  layout: "stacked" | "inline";
  initial?: string;
  running?: boolean;
  disabled?: boolean;
  onSubmit?: (v: string) => void;
}

function PromptBox({ layout, initial = "", running, disabled, onSubmit = () => {} }: Props) {
  const [value, setValue] = React.useState(initial);
  const stacked = layout === "stacked";
  return (
    <div className="mx-auto flex w-full max-w-192 flex-col">
      <ChatComposer
        layout={layout}
        value={value}
        onValueChange={setValue}
        onSubmit={(v) => {
          onSubmit(v);
          setValue("");
        }}
        running={running}
        onStop={() => {}}
        disabled={disabled}
        placeholder={stacked ? "Size nasıl yardımcı olabilirim?" : "Yanıtla"}
        sendLabel="Mesajı gönder"
        stopLabel="Durdur"
        leading={
          stacked ? (
            <ChatComposerButton aria-label="Dosya ekle" disabled={disabled}>
              <PlusIcon />
            </ChatComposerButton>
          ) : undefined
        }
        trailing={
          stacked ? (
            <>
              <ChatComposerButton aria-label="Dikte et" disabled={disabled}>
                <MicIcon />
              </ChatComposerButton>
              <ChatComposerButton aria-label="Sesli mod" disabled={disabled}>
                <AudioLinesIcon />
              </ChatComposerButton>
            </>
          ) : undefined
        }
      />
      {stacked ? (
        <ChatComposerBar>
          <Button variant="ghost" size="sm">
            Proje
            <ChevronDownIcon />
          </Button>
          <div className="ml-auto flex items-center">
            <Button variant="ghost" size="sm">
              Derin 5.5 <span className="text-on-surface-subtle">Orta</span>
            </Button>
            <Button variant="ghost" size="sm">
              Otomatik
            </Button>
          </div>
        </ChatComposerBar>
      ) : (
        <ChatComposerBar className="gap-0.5">
          <ChatMessageAction label="Dosya ekle">
            <PlusIcon />
          </ChatMessageAction>
          <ChatMessageAction label="Dikte et">
            <MicIcon />
          </ChatMessageAction>
          <ChatDisclaimer className="flex-1">Kit yapay zekâdır ve hata yapabilir.</ChatDisclaimer>
          <Button variant="ghost" size="xs">
            Derin 5.5 <span className="text-on-surface-subtle">Orta</span>
          </Button>
        </ChatComposerBar>
      )}
    </div>
  );
}

export const NewChatEmpty: StoryObj = {
  name: "New chat · empty",
  render: () => <PromptBox layout="stacked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeDisabled();
    for (const name of ["Dosya ekle", "Dikte et", "Sesli mod", "Proje", "Otomatik"]) await expect(canvas.getByRole("button", { name: new RegExp(name) })).toBeVisible();
  },
};

export const NewChatTyped: StoryObj<{ onSubmit: (v: string) => void }> = {
  name: "New chat · typed, Enter sends",
  args: { onSubmit: fn() },
  render: (args) => <PromptBox layout="stacked" onSubmit={args.onSubmit} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("textbox", { name: "Size nasıl yardımcı olabilirim?" });
    await userEvent.type(box, "Şubat stok sayımı{Shift>}{Enter}{/Shift}İkinci satır");
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeEnabled();
    await userEvent.keyboard("{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith("Şubat stok sayımı\nİkinci satır");
    await waitFor(() => expect(box).toHaveValue(""));
  },
};

export const NewChatRunning: StoryObj = {
  name: "New chat · answering (stop)",
  render: () => <PromptBox layout="stacked" running />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Durdur" })).toBeEnabled();
  },
};

export const NewChatDisabled: StoryObj = {
  name: "New chat · disabled",
  render: () => <PromptBox layout="stacked" initial="Bağlantı yok" disabled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox")).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Dosya ekle" })).toBeDisabled();
  },
};

export const ThreadEmpty: StoryObj = {
  name: "Thread · empty",
  render: () => <PromptBox layout="inline" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeDisabled();
    await expect(canvas.getByText("Kit yapay zekâdır ve hata yapabilir.")).toBeVisible();
  },
};

export const ThreadNarrow: StoryObj = {
  name: "Thread · phone width",
  render: () => (
    <div className="w-80">
      <PromptBox layout="inline" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("textbox", { name: "Yanıtla" });
    // One empty line: the box does not keep a height measured before it had its width.
    await waitFor(() => expect(box.getBoundingClientRect().height).toBeLessThanOrEqual(21));
  },
};

export const ThreadRunning: StoryObj = {
  name: "Thread · answering (stop)",
  render: () => <PromptBox layout="inline" running />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Durdur" })).toBeVisible();
  },
};
