import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

/** Chat parts: thread, composer, attachments and the new-chat screen. The cases live in @kit/examples (web and native). */
export default { title: "Components/Data/Chat" } satisfies Meta;

export const Overview = overview("chat");
export const Messages = story("chat", "Messages", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("log", { name: "Sohbet" })).toBeVisible();
    await expect(canvas.getByRole("status", { name: "Yanıt yazılıyor" })).toBeInTheDocument();
    const copy = canvas.getByRole("button", { name: "Kopyala" });
    copy.focus();
    await expect(copy).toHaveFocus();
  },
});
export const Composer = story("chat", "Composer", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [box] = canvas.getAllByRole("textbox", { name: "Size nasıl yardımcı olabilirim?" });
    const [send] = canvas.getAllByRole("button", { name: "Mesajı gönder" });
    await expect(send).toBeDisabled();
    await userEvent.type(box, "Merhaba{Shift>}{Enter}{/Shift}ikinci satır");
    await expect(box).toHaveValue("Merhaba\nikinci satır");
    await expect(send).toBeEnabled();
    await userEvent.keyboard("{Enter}");
    await expect(canvas.getByText("Gönderildi: Merhaba ikinci satır", { normalizer: (t) => t.replace(/\s+/g, " ") })).toBeVisible();
    await expect(box).toHaveValue("");
    await expect(canvas.getByRole("button", { name: "Durdur" })).toBeEnabled();
    await expect(canvas.getAllByRole("textbox")[2]).toBeDisabled();
    // The inline layout keeps the text and the send button on one row: 8px padding + the button (44px in compact density).
    // kit-allow: DOM query selector, not a class
    const inline = canvasElement.querySelector('[data-layout="inline"]')!;
    const sendInline = within(inline as HTMLElement).getByRole("button", { name: "Mesajı gönder" });
    await expect(inline.getBoundingClientRect().height).toBe(sendInline.getBoundingClientRect().height + 16);
  },
});
export const Attachment = story("chat", "Attachment", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("PDF · 248 KB")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Mesajı gönder" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Kaldır: fatura-aralık.pdf" }));
    await expect(canvas.queryByText("fatura-aralık.pdf")).toBeNull();
    await userEvent.type(canvas.getByRole("textbox"), "Özetle");
    await expect(canvas.getByRole("button", { name: "Mesajı gönder" })).toBeEnabled();
  },
});
export const NewChat = story("chat", "NewChat", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("heading", { level: 1, name: "Günaydın, Şule" })).toBeVisible();
  },
});
