import type { Meta } from "@storybook/react-vite";
import { expect, screen, userEvent, within } from "storybook/test";
import { overview, story } from "../../cases";

export default { title: "Components/Forms/Date picker" } satisfies Meta;

export const Overview = overview("date-picker");
export const Default = story("date-picker", "Default", {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", { name: /Teslim tarihi/ });
    await expect(trigger).toHaveTextContent("Tarih seçin");
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getAllByRole("button", { name: /15/ })[0]);
    await expect(trigger).not.toHaveTextContent("Tarih seçin");
  },
});
export const Invalid = story("date-picker", "Invalid");
export const Disabled = story("date-picker", "Disabled");
