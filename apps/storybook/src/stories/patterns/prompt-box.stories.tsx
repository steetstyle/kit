import { PromptBox } from "@kit/examples/web";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";

/**
 * The prompt box as in the reference app: ChatComposer with its tools (+ menu, dictation, voice mode, "/" menu, attachments) and
 * the bar under it (project, model and effort, permission mode). One story per state and per interaction; run them in
 * each theme, mode and density from the toolbar.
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

function Box({ layout, initial = "", running, disabled, onSubmit = () => {} }: Props) {
  const [value, setValue] = React.useState(initial);
  return (
    <div className="mx-auto flex w-full max-w-192 flex-col pt-72">
      <PromptBox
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
      />
    </div>
  );
}

const box = (el: HTMLElement) => within(el).getByRole("textbox");
/** A closing menu keeps the page aria-hidden until it has faded out. */
const menuGone = () => waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
/** Menus and popovers fade in: wait until the element is actually visible. */
const shown = async (el: HTMLElement | Promise<HTMLElement>) => {
  const node = await el;
  await waitFor(() => expect(node).toBeVisible());
  return node;
};

export const NewChatEmpty: StoryObj = {
  name: "New chat · empty",
  render: () => <Box layout="stacked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // As in the reference app: no send button until there is text.
    await expect(canvas.queryByRole("button", { name: "Mesajı gönder" })).toBeNull();
    for (const name of ["Dosya, bağlayıcı ve daha fazlasını ekle", "Dikte et", "Mikrofon ayarları", "Sesli modu kullan", "Proje", "Model: Derin 5.5 Orta", "İzin modu: Otomatik"])
      await expect(canvas.getByRole("button", { name })).toBeVisible();
    // The "/" hint shows once the box has focus.
    await userEvent.click(box(canvasElement));
    await expect(box(canvasElement)).toHaveAttribute("placeholder", "Beceriler için / yazın");
  },
};

export const NewChatTyped: StoryObj<{ onSubmit: (v: string) => void }> = {
  name: "New chat · typed, Enter sends",
  args: { onSubmit: fn() },
  render: (args) => <Box layout="stacked" onSubmit={args.onSubmit} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(box(canvasElement), "Şubat stok sayımı{Shift>}{Enter}{/Shift}İkinci satır");
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeEnabled();
    // With text, voice mode moves left of the mic.
    const order = canvas.getAllByRole("button").map((b) => b.getAttribute("aria-label"));
    await expect(order.indexOf("Sesli modu kullan")).toBeLessThan(order.indexOf("Dikte et"));
    await userEvent.keyboard("{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith("Şubat stok sayımı\nİkinci satır");
    await waitFor(() => expect(box(canvasElement)).toHaveValue(""));
  },
};

export const AddMenu: StoryObj = {
  name: "+ menu · plugins, devices, research",
  render: () => <Box layout="stacked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Dosya, bağlayıcı ve daha fazlasını ekle" }));
    for (const name of ["Yükle", "Çıktılarınız", "Tasarım sistemi", "Eklentiler", "Cihazlar"]) await shown(screen.findByRole("menuitem", { name: new RegExp(name) }));
    await expect(screen.getByRole("menuitemcheckbox", { name: "Bellek" })).toHaveAttribute("aria-checked", "true");
    // Plugins → a skill puts "/rapor-yazici " in the box.
    await userEvent.click(screen.getByRole("menuitem", { name: "Eklentiler" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "rapor-yazici" }));
    await menuGone();
    await waitFor(() => expect(box(canvasElement)).toHaveValue("/rapor-yazici "));
    // Research turns on and shows as a chip next to +, which turns it off again.
    await userEvent.click(canvas.getByRole("button", { name: "Dosya, bağlayıcı ve daha fazlasını ekle" }));
    await userEvent.click(await screen.findByRole("menuitemcheckbox", { name: "Araştırma" }));
    await menuGone();
    const off = await canvas.findByRole("button", { name: "Araştırma kapat" });
    await userEvent.click(off);
    await waitFor(() => expect(canvas.queryByRole("button", { name: "Araştırma kapat" })).toBeNull());
    // Devices lists where tasks run.
    await userEvent.click(canvas.getByRole("button", { name: "Dosya, bağlayıcı ve daha fazlasını ekle" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Cihazlar" }));
    await shown(screen.findByText("Görevler şurada çalışır"));
    await userEvent.keyboard("{Escape}{Escape}");
    // Let the menu finish fading out before the accessibility check runs.
    await menuGone();
  },
};

export const Attachments: StoryObj = {
  name: "Attachments (upload, remove)",
  render: () => <Box layout="stacked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector("input[type=file]") as HTMLInputElement;
    await userEvent.upload(input, [new File(["a".repeat(2048)], "stok-sayımı.xlsx"), new File(["b"], "notlar.pdf")]);
    await expect(canvas.getByText("stok-sayımı.xlsx")).toBeVisible();
    await expect(canvas.getByText("XLSX · 2 KB")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Kaldır: notlar.pdf" }));
    await expect(canvas.queryByText("notlar.pdf")).toBeNull();
  },
};

export const SlashMenu: StoryObj = {
  name: "/ menu · filter, arrows, Enter, Escape",
  render: () => <Box layout="stacked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(box(canvasElement), "/");
    const list = await canvas.findByRole("listbox", { name: "Beceriler ve eylemler" });
    await expect(within(list).getAllByRole("option").length).toBeGreaterThan(6);
    await userEvent.keyboard("{ArrowDown}");
    await expect(within(list).getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true");
    await userEvent.type(box(canvasElement), "sl");
    await waitFor(() => expect(within(list).getAllByRole("option")[0]).toHaveTextContent("Slaytlar"));
    await expect(within(list).getAllByRole("option")[0]).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(box(canvasElement)).toHaveValue("/slaytlar "));
    await expect(canvas.queryByRole("listbox")).toBeNull();
    await userEvent.clear(box(canvasElement));
    await userEvent.type(box(canvasElement), "/x");
    await expect(await canvas.findByText("Eşleşen yok")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(canvas.queryByRole("listbox")).toBeNull());
  },
};

export const Dictation: StoryObj = {
  name: "Dictation and microphone settings",
  render: () => <Box layout="stacked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Mikrofon ayarları" }));
    await shown(screen.findByRole("meter", { name: "Mikrofon düzeyi" }));
    await userEvent.click(screen.getByRole("menuitem", { name: /Dil/ }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "Türkçe" }));
    await menuGone();
    await userEvent.click(canvas.getByRole("button", { name: "Dikte et" }));
    await expect(canvas.getByRole("button", { name: "Dikteyi durdur" })).toHaveAttribute("aria-pressed", "true");
    // The demo "hears" a sentence and stops by itself.
    await waitFor(() => expect(box(canvasElement)).toHaveValue("Cumartesi akşamı için dört kişilik bir masa ayırtmak istiyorum."), { timeout: 4000 });
  },
};

export const VoiceMode: StoryObj = {
  name: "Voice mode",
  render: () => <Box layout="stacked" />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Sesli modu kullan" }));
    const dialog = await screen.findByRole("dialog", { name: "Sesli mod" });
    await expect(within(dialog).getByRole("status")).toHaveTextContent("Dinliyorum…");
    await waitFor(() => expect(within(dialog).getByRole("status")).toHaveTextContent("Konuşuyor…"), { timeout: 4000 });
    await expect(within(dialog).getByText("Yarın İzmir'de hava nasıl olacak?")).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: "Mikrofonu kapat" }));
    await expect(within(dialog).getByRole("status")).toHaveTextContent("Mikrofon kapalı");
    await userEvent.click(within(dialog).getByRole("button", { name: "Bitir" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
};

export const Pickers: StoryObj = {
  name: "Project, model, effort, permission mode",
  render: () => <Box layout="stacked" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Project: search, pick, the button shows its name.
    await userEvent.click(canvas.getByRole("button", { name: "Proje" }));
    await userEvent.type(await screen.findByRole("textbox", { name: "Projelerde ara" }), "tez");
    await expect(screen.getAllByRole("option")).toHaveLength(1);
    await userEvent.click(screen.getByRole("option", { name: "Çağla'nın tez çalışması" }));
    await shown(canvas.findByRole("button", { name: "Çağla'nın tez çalışması" }));
    // Model and effort.
    await userEvent.click(canvas.getByRole("button", { name: "Model: Derin 5.5 Orta" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: /Efor/ }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "Yüksek" }));
    await menuGone();
    await shown(canvas.findByRole("button", { name: "Model: Derin 5.5 Yüksek" }));
    // Permission mode: each mode says what it means.
    await userEvent.click(canvas.getByRole("button", { name: "İzin modu: Otomatik" }));
    await shown(screen.findByText(/yeni sitelere girmeden önce sorar/));
    await userEvent.click(screen.getByRole("menuitemradio", { name: /Elle/ }));
    await menuGone();
    await shown(canvas.findByRole("button", { name: "İzin modu: Elle" }));
  },
};

export const NewChatRunning: StoryObj = {
  name: "New chat · answering (stop)",
  render: () => <Box layout="stacked" running />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Durdur" })).toBeEnabled();
  },
};

export const NewChatDisabled: StoryObj = {
  name: "New chat · disabled",
  render: () => <Box layout="stacked" initial="Bağlantı yok" disabled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox")).toBeDisabled();
    for (const name of ["Dosya, bağlayıcı ve daha fazlasını ekle", "Dikte et", "Sesli modu kullan", "Proje"]) await expect(canvas.getByRole("button", { name })).toBeDisabled();
  },
};

export const ThreadEmpty: StoryObj = {
  name: "Thread · empty",
  render: () => <Box layout="inline" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeDisabled();
    await expect(canvas.getByText("Kit yapay zekâdır ve hata yapabilir.")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Dosya, bağlayıcı ve daha fazlasını ekle" })).toBeVisible();
  },
};

export const ThreadNarrow: StoryObj = {
  name: "Thread · phone width",
  render: () => (
    <div className="w-80">
      <Box layout="inline" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const textbox = within(canvasElement).getByRole("textbox", { name: "Yanıtla" });
    // One empty line: the box does not keep a height measured before it had its width.
    await waitFor(() => expect(textbox.getBoundingClientRect().height).toBeLessThanOrEqual(21));
  },
};

export const ThreadRunning: StoryObj = {
  name: "Thread · answering (stop)",
  render: () => <Box layout="inline" running />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Durdur" })).toBeVisible();
  },
};
