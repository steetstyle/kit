import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Data/Table" } satisfies Meta;

export const Overview = overview("table");
export const Basic = story("table", "Basic", {
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Son siparişler" });
    await expect(within(table).getAllByRole("row")).toHaveLength(5);
  },
});
