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
export const Indeterminate = story("checkbox", "Indeterminate", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const all = c.getByRole("checkbox", { name: "Tüm süslemeler" });
    await expect(all).toHaveAttribute("aria-checked", "mixed");
    await userEvent.click(all);
    await expect(all).toBeChecked();
    await expect(c.getByRole("checkbox", { name: "Çikolata" })).toBeChecked();
    await userEvent.click(c.getByRole("checkbox", { name: "Fındık" }));
    await expect(all).toHaveAttribute("aria-checked", "mixed");
  },
});
export const Disabled = story("checkbox", "Disabled", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("checkbox", { name: "Pasif" })).toBeDisabled();
  },
});
