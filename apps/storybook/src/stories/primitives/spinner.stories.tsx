import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../cases";

export default { title: "Primitives/Spinner" } satisfies Meta;

export const Overview = overview("spinner");
export const Default = story("spinner", "Default", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("status")).toBeVisible();
  },
});
export const Button = story("spinner", "Button");
