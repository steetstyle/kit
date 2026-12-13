import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Context menu" } satisfies Meta;

export const Overview = overview("context-menu");
export const Actions = story("context-menu", "Actions", {
  play: async ({ canvasElement }) => {
    const area = within(canvasElement).getByText("Siparişe sağ tıklayın");
    // kit-allow: user-event key syntax, not a class
    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    await waitFor(async () => expect(await screen.findByRole("menuitem", { name: /Ayrıntıları aç/ })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
export const Checkboxes = story("context-menu", "Checkboxes", {
  play: async ({ canvasElement }) => {
    const area = within(canvasElement).getByText("Ürüne sağ tıklayın");
    // kit-allow: user-event key syntax, not a class
    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    await waitFor(async () => expect(await screen.findByRole("menuitemcheckbox", { name: "Kargoya hazır" })).toHaveAttribute("aria-checked", "true"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
