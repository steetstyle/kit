import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Layout/Button group" } satisfies Meta;

export const Overview = overview("button-group");
export const Actions = story("button-group", "Actions", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("group", { name: "Sipariş işlemleri" })).toBeInTheDocument();
  },
});
export const Vertical = story("button-group", "Vertical", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("group", { name: "Yakınlaştırma" })).toHaveAttribute("data-orientation", "vertical");
  },
});
