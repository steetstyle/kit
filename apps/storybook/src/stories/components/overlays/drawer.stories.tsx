import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Drawer" } satisfies Meta;

export const Overview = overview("drawer");
export const Bottom = story("drawer", "Bottom", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Sepeti aç" }));
    const dialog = await screen.findByRole("dialog");
    await expect(within(dialog).getByText("Sepetim")).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: "Alışverişe devam et" }));
  },
});
export const Side = story("drawer", "Side");
