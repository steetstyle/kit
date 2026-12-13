import type { Meta } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Layout/Page" } satisfies Meta;

export const Overview = overview("page");
export const Layout = story("page", "Layout", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvas.getByRole("heading", { level: 1, name: "Siparişler" });
    await expect(getComputedStyle(title).fontSize).toBe("24px");
    await expect(canvas.getByRole("heading", { level: 2, name: "Bugün" })).toBeVisible();
    // kit-allow: DOM query selector, not a class
    const page = canvasElement.querySelector('[data-slot="page"]')!;
    await expect(page.getBoundingClientRect().width).toBeLessThanOrEqual(1008);
  },
});
