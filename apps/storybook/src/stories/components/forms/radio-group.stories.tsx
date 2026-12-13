import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Radio group" } satisfies Meta;

export const Overview = overview("radio-group");
export const Vertical = story("radio-group", "Vertical", {
  play: async ({ canvasElement }) => {
    const fast = within(canvasElement).getByRole("radio", { name: "Hızlı" });
    await userEvent.click(fast);
    await expect(fast).toBeChecked();
  },
});
export const Horizontal = story("radio-group", "Horizontal");
export const Disabled = story("radio-group", "Disabled", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("radio", { name: "Hızlı" })).toBeDisabled();
  },
});
