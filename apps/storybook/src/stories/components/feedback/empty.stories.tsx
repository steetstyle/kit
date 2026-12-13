import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Feedback/Empty" } satisfies Meta;

export const Overview = overview("empty");
export const Action = story("empty", "Action", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Bağlantıyı kopyala" })).toBeVisible();
  },
});
export const Search = story("empty", "Search");
