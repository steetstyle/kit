import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Feedback/Alert" } satisfies Meta;

export const Overview = overview("alert");
export const Tones = story("alert", "Tones", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("alert")).toHaveLength(2);
    await expect(canvas.getAllByRole("status")).toHaveLength(3);
  },
});
export const Action = story("alert", "Action", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Stok ekle" })).toBeVisible();
  },
});
