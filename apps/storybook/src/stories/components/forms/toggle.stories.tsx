import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Toggle" } satisfies Meta;

export const Overview = overview("toggle");
export const Variants = story("toggle", "Variants", {
  play: async ({ canvasElement }) => {
    const bold = within(canvasElement).getByRole("button", { name: "Kalın" });
    await userEvent.click(bold);
    await expect(bold).toHaveAttribute("aria-pressed", "true");
  },
});
export const Sizes = story("toggle", "Sizes");
export const Disabled = story("toggle", "Disabled");
