import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Layout/Collapsible" } satisfies Meta;

export const Overview = overview("collapsible");
export const Basic = story("collapsible", "Basic", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText("Lokum kutusu")).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Ürünleri göster" }));
    await expect(canvas.getByText("Lokum kutusu")).toBeVisible();
  },
});
