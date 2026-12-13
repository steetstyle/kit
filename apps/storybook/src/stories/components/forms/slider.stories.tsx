import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Slider" } satisfies Meta;

export const Overview = overview("slider");
export const Single = story("slider", "Single", {
  play: async ({ canvasElement }) => {
    const volume = within(canvasElement).getByRole("slider");
    await expect(volume).toHaveAttribute("aria-valuenow", "40");
    volume.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(volume).toHaveAttribute("aria-valuenow", "41");
  },
});
export const Disabled = story("slider", "Disabled");
export const Range = story("slider", "Range", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole("slider")).toHaveLength(2);
  },
});
