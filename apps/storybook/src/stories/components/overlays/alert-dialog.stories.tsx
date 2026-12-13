import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Alert dialog" } satisfies Meta;

export const Overview = overview("alert-dialog");
export const Destructive = story("alert-dialog", "Destructive", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Mağazayı sil" }));
    const dialog = await screen.findByRole("alertdialog");
    await expect(dialog).toHaveAccessibleName("Mağaza silinsin mi?");
    // The safe choice has focus, so Enter does not delete by accident.
    await expect(screen.getByRole("button", { name: "Vazgeç" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  },
});
export const Neutral = story("alert-dialog", "Neutral");
