import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Select" } satisfies Meta;

export const Overview = overview("select");
export const Default = story("select", "Default", {
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("combobox", { name: /Şehir/ }));
    await userEvent.click(await screen.findByRole("option", { name: "İstanbul" }));
    await waitFor(() => expect(within(canvasElement).getByRole("combobox", { name: /Şehir/ })).toHaveTextContent("İstanbul"));
  },
});
export const Placeholder = story("select", "Placeholder");
export const Invalid = story("select", "Invalid");
export const Disabled = story("select", "Disabled", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("combobox", { name: /Pasif şehir/ })).toBeDisabled();
  },
});
