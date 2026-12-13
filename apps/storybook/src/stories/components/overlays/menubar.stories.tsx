import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Menubar" } satisfies Meta;

export const Overview = overview("menubar");
export const Menus = story("menubar", "Menus", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("menuitem", { name: "Dosya" }));
    await waitFor(async () => expect(await screen.findByRole("menuitem", { name: /Yeni sipariş/ })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
export const Checkboxes = story("menubar", "Checkboxes", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("menuitem", { name: "Görünüm" }));
    const side = await screen.findByRole("menuitemcheckbox", { name: "Kenar çubuğu" });
    await waitFor(() => expect(side).toBeVisible());
    await expect(side).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
