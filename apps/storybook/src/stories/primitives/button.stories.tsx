import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../cases";

export default { title: "Primitives/Button" } satisfies Meta;

export const Overview = overview("button");
export const Variants = story("button", "Variants", {
  play: async ({ canvasElement }) => {
    const primary = within(canvasElement).getByRole("button", { name: "primary" });
    await userEvent.click(primary);
    await expect(primary).toHaveFocus();
  },
});
export const Sizes = story("button", "Sizes");
export const Icon = story("button", "Icon", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button", { name: "Ekle icon" })).toBeVisible();
  },
});
export const States = story("button", "States", {
  play: async ({ canvasElement }) => {
    const busy = within(canvasElement).getByRole("button", { name: /Gönderiliyor/ });
    await expect(busy).toBeDisabled();
    await expect(busy).toHaveAttribute("aria-busy", "true");
  },
});
export const AsLink = story("button", "AsLink", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("link", { name: "Belgeler" })).toHaveAttribute("href", "#belgeler");
  },
});
