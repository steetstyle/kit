import type { Meta } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Navigation/Sidebar" } satisfies Meta;

export const Overview = overview("sidebar");
export const Menu = story("sidebar", "Menu", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("complementary", { name: "Ana gezinme" });
    await expect(nav).toBeVisible();
    await expect(within(nav).getByRole("button", { name: "Panel" })).toHaveAttribute("aria-current", "page");
    await expect(within(nav).getByRole("button", { name: /Siparişler/ })).toHaveTextContent("12");

    // The rail resizes between the sidebar-min and sidebar-max tokens; Enter goes back to the token width.
    const rail = within(nav).getByRole("separator", {
      name: "Kenar çubuğunu boyutlandır",
    });
    await waitFor(() => expect(rail).toHaveAttribute("aria-valuenow", "288"));
    await expect(rail).toHaveAttribute("aria-valuemin", "232");
    await expect(rail).toHaveAttribute("aria-valuemax", "420");
    rail.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(nav.getBoundingClientRect().width).toBe(304);
    await userEvent.keyboard("{End}");
    await expect(nav.getBoundingClientRect().width).toBe(420);
    await userEvent.keyboard("{Home}");
    await expect(nav.getBoundingClientRect().width).toBe(232);
    await userEvent.keyboard("{Enter}");
    await expect(nav.getBoundingClientRect().width).toBe(288);
    // Dragging by 40px widens it by 40px.
    const x = rail.getBoundingClientRect().x + 6;
    fireEvent.pointerDown(rail, { button: 0, clientX: x, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: x + 40, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: x + 40, pointerId: 1 });
    await expect(nav.getBoundingClientRect().width).toBe(328);

    await userEvent.click(canvas.getByRole("button", { name: "Toggle sidebar" }));
    await expect(canvas.queryByRole("complementary", { name: "Ana gezinme" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Toggle sidebar" })).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(canvas.getByRole("button", { name: "Toggle sidebar" }));
    await expect(canvas.getByRole("complementary", { name: "Ana gezinme" })).toBeVisible();
  },
});
