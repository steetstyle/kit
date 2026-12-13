import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../cases";

export default { title: "Primitives/Kbd" } satisfies Meta;

export const Overview = overview("kbd");
export const Keys = story("kbd", "Keys");
export const Shortcut = story("kbd", "Shortcut", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("K").tagName).toBe("KBD");
  },
});
