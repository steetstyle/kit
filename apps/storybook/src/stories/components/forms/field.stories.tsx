import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Field" } satisfies Meta;

export const Overview = overview("field");
export const Description = story("field", "Description");
export const Error = story("field", "Error", {
  play: async ({ canvasElement }) => {
    const email = within(canvasElement).getByLabelText("E-posta");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription("Geçerli bir e-posta yazın.");
  },
});
export const Required = story("field", "Required", {
  play: async ({ canvasElement }) => {
    const city = within(canvasElement).getByRole("combobox", { name: /Teslimat şehri/ });
    await expect(city).toHaveAttribute("aria-required", "true");
    await expect(city).toHaveAttribute("aria-invalid", "true");
    await expect(city).toHaveAccessibleDescription("Bir şehir seçin.");
  },
});
