import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Overlays/Dropdown menu" } satisfies Meta;

export const Overview = overview("dropdown-menu");
export const Actions = story("dropdown-menu", "Actions", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "İşlemler" }));
    await waitFor(async () => expect(await screen.findByRole("menuitem", { name: "Sil" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
export const Checkboxes = story("dropdown-menu", "Checkboxes", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Görünüm" }));
    await waitFor(async () => expect(await screen.findByRole("menuitemcheckbox", { name: "Kenar çubuğu" })).toHaveAttribute("aria-checked", "true"));
    await expect(screen.getByRole("menuitemcheckbox", { name: "Kompakt" })).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
export const Radio = story("dropdown-menu", "Radio", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Sırala" }));
    await waitFor(async () => expect(await screen.findByRole("menuitemradio", { name: "En yeni" })).toHaveAttribute("aria-checked", "true"));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
export const Submenu = story("dropdown-menu", "Submenu", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Paylaş" }));
    await userEvent.click(await screen.findByRole("menuitem", { name: "Gönder" }));
    await waitFor(async () => expect(await screen.findByRole("menuitem", { name: "SMS" })).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  },
});
