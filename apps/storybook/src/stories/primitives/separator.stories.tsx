import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../cases";

export default { title: "Primitives/Separator" } satisfies Meta;

export const Overview = overview("separator");
export const Horizontal = story("separator", "Horizontal");
export const Vertical = story("separator", "Vertical", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  },
});
