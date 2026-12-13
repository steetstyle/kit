import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Navigation/Breadcrumb" } satisfies Meta;

export const Overview = overview("breadcrumb");
export const Basic = story("breadcrumb", "Basic", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("navigation", { name: "Konum" })).toBeInTheDocument();
    await expect(canvas.getByText("Sipariş no. 1042")).toHaveAttribute("aria-current", "page");
  },
});
export const Collapsed = story("breadcrumb", "Collapsed", {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole("navigation", { name: "Uzun konum" });
    await expect(within(nav).getByText("Diğer sayfalar")).toBeInTheDocument();
    await expect(within(nav).getByText("Şule Yılmaz")).toHaveAttribute("aria-current", "page");
  },
});
