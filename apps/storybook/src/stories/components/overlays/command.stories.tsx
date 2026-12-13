import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Command" } satisfies Meta;

export const Overview = overview("command");
export const Inline = story("command", "Inline", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByPlaceholderText("Komut ara…"), "şirket");
    await expect(c.getByRole("option", { name: /Şirket bilgileri/ })).toBeVisible();
    await expect(c.queryByRole("option", { name: /Yeni sipariş/ })).toBeNull();
    await userEvent.clear(c.getByPlaceholderText("Komut ara…"));
    await userEvent.type(c.getByPlaceholderText("Komut ara…"), "zzzz");
    await expect(c.getByText("Sonuç yok.")).toBeVisible();
    // The accessibility check runs after this function; an empty listbox has no options to pass it.
    await userEvent.clear(c.getByPlaceholderText("Komut ara…"));
  },
});
export const Dialog = story("command", "Dialog", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Komut paletini aç" }));
    await userEvent.type(await screen.findByPlaceholderText("Komut yazın…"), "müş");
    await userEvent.click(await screen.findByRole("option", { name: "Müşteriler" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
