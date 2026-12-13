import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Data/Card" } satisfies Meta;

export const Overview = overview("card");
export const Basic = story("card", "Basic", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("₺4.820,50")).toBeVisible();
  },
});
export const Actions = story("card", "Actions");
