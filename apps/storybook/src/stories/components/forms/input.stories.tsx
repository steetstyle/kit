import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Input" } satisfies Meta;

export const Overview = overview("input");
export const Default = story("input", "Default", {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole("textbox", { name: "Ad soyad" });
    await userEvent.type(input, "Çağla Işık");
    await expect(input).toHaveValue("Çağla Işık");
  },
});
export const Invalid = story("input", "Invalid", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("textbox", { name: "E-posta" })).toHaveAttribute("aria-invalid", "true");
  },
});
export const Disabled = story("input", "Disabled", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("textbox", { name: "Pasif alan" })).toBeDisabled();
  },
});
