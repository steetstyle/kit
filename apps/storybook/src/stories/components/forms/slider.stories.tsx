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
export const Range = story("slider", "Range", {
  play: async ({ canvasElement }) => {
    const [from, to] = within(canvasElement).getAllByRole("slider");
    await expect(from).toHaveAttribute("aria-valuenow", "250");
    await expect(to).toHaveAttribute("aria-valuenow", "750");
    to!.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(to).toHaveAttribute("aria-valuenow", "700");
  },
});
export const Disabled = story("slider", "Disabled");
