import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Layout/Scroll area" } satisfies Meta;

export const Overview = overview("scroll-area");
export const Vertical = story("scroll-area", "Vertical", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Uşak")).toBeInTheDocument();
  },
});
export const Horizontal = story("scroll-area", "Horizontal");
