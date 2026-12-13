import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../cases";

export default { title: "Primitives/Avatar" } satisfies Meta;

export const Overview = overview("avatar");
export const Sizes = story("avatar", "Sizes");
export const Fallback = story("avatar", "Fallback", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("İG")).toBeVisible();
  },
});
