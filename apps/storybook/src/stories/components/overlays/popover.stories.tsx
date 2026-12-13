import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Popover" } satisfies Meta;

export const Overview = overview("popover");
export const Text = story("popover", "Text", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Kargo bilgisi" }));
    await waitFor(async () => expect(await screen.findByText("İstanbul içi ertesi gün teslim.")).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
export const Form = story("popover", "Form", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Bildirim ayarı" }));
    const sms = await screen.findByRole("switch", { name: "SMS ile bildir" });
    await userEvent.click(sms);
    await expect(sms).not.toBeChecked();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  },
});
