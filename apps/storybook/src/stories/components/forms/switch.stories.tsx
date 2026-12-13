import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Switch" } satisfies Meta;

export const Overview = overview("switch");
export const States = story("switch", "States", {
  play: async ({ canvasElement }) => {
    const sw = within(canvasElement).getByRole("switch", { name: "Kampanyalar" });
    await userEvent.click(sw);
    await expect(sw).toBeChecked();
  },
});
export const Disabled = story("switch", "Disabled");
