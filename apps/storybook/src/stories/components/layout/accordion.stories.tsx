import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Layout/Accordion" } satisfies Meta;

export const Overview = overview("accordion");
export const Single = story("accordion", "Single", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const kargo = canvas.getByRole("button", { name: "Kargo ne kadar sürer?" });
    const iade = canvas.getByRole("button", { name: "İade nasıl yapılır?" });
    await expect(kargo).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(iade);
    await expect(iade).toHaveAttribute("aria-expanded", "true");
    await expect(kargo).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("button", { name: "Kurumsal fatura (yakında)" })).toBeDisabled();
  },
});
export const Multiple = story("accordion", "Multiple", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Hangi kartlar geçer?" })).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Hangi kartlar geçer?" }));
    await expect(canvas.getByRole("button", { name: "Hangi kartlar geçer?" })).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("button", { name: "Kapıda ödeme var mı?" })).toHaveAttribute("aria-expanded", "true");
  },
});
