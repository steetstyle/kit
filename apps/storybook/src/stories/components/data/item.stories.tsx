import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Data/Item" } satisfies Meta;

export const Overview = overview("item");
export const Variants = story("item", "Variants");
export const Link = story("item", "Link", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("link", { name: /Sipariş no. 1042/ })).toHaveAttribute("href", "/siparisler/1042");
  },
});
