import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Label" } satisfies Meta;

export const Overview = overview("label");
export const Text = story("label", "Text");
export const Control = story("label", "Control", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByText("Koşulları okudum"));
    await expect(c.getByRole("checkbox")).toBeChecked();
  },
});
