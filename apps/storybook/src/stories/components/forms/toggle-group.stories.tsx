import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Toggle group" } satisfies Meta;

export const Overview = overview("toggle-group");
export const Single = story("toggle-group", "Single", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("radio", { name: "Ortala" }));
    await expect(c.getByRole("radio", { name: "Ortala" })).toHaveAttribute("aria-checked", "true");
    await expect(c.getByRole("radio", { name: "Sola hizala" })).toHaveAttribute("aria-checked", "false");
  },
});
export const Multiple = story("toggle-group", "Multiple", {
  play: async ({ canvasElement }) => {
    const italic = within(canvasElement).getByRole("button", { name: "İtalik" });
    await userEvent.click(italic);
    await expect(italic).toHaveAttribute("aria-pressed", "true");
    await expect(within(canvasElement).getByRole("button", { name: "Kalın" })).toHaveAttribute("aria-pressed", "true");
  },
});
export const Disabled = story("toggle-group", "Disabled");
