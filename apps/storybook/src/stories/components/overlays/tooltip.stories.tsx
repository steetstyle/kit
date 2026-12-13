import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Tooltip" } satisfies Meta;

export const Overview = overview("tooltip");
export const Text = story("tooltip", "Text");
export const Icon = story("tooltip", "Icon", {
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("button", { name: "Bilgi" }));
    await waitFor(async () => expect((await screen.findAllByText("KDV dahil"))[0]).toBeVisible());
  },
});
