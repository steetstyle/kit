import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Checkbox" } satisfies Meta;

export const Overview = overview("checkbox");
export const States = story("checkbox", "States", {
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox", { name: "Seçili değil" });
    await userEvent.click(box);
    await expect(box).toBeChecked();
  },
});
export const Disabled = story("checkbox", "Disabled", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("checkbox", { name: "Pasif" })).toBeDisabled();
  },
});
export const Indeterminate = story("checkbox", "Indeterminate", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("checkbox", { name: "Kısmen" })).toHaveAttribute("aria-checked", "mixed");
  },
});
