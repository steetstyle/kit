import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Navigation/Navigation menu" } satisfies Meta;

export const Overview = overview("navigation-menu");
export const Menu = story("navigation-menu", "Menu", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Ürünler" }));
    await waitFor(async () => expect(await screen.findByRole("link", { name: /Rize çayı/ })).toBeVisible());
    // Radix leaves focus guards that axe flags while the panel is open.
    await userEvent.keyboard("{Escape}");
  },
});
