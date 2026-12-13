import type { Meta } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Navigation/Pagination" } satisfies Meta;

export const Overview = overview("pagination");
export const Pages = story("pagination", "Pages", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("link", { name: "2" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(canvas.getByRole("link", { name: "3" }));
    await expect(canvas.getByRole("link", { name: "3" })).toHaveAttribute("aria-current", "page");
    await userEvent.click(canvas.getByRole("link", { name: /Sonraki/ }));
    await expect(canvas.getByRole("link", { name: "4" })).toHaveAttribute("aria-current", "page");
  },
});
export const Ellipsis = story("pagination", "Ellipsis", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Diğer sayfalar")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("link", { name: "12" }));
    await expect(canvas.getByRole("link", { name: "12" })).toHaveAttribute("aria-current", "page");
  },
});
