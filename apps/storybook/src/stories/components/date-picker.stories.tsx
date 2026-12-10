import { DatePicker, Field } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { tr } from "react-day-picker/locale";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Date picker" } satisfies Meta;
export default meta;

export const DatePickerStory: StoryObj = {
  name: "Date picker",
  render: () => (
    <div className="flex w-72 flex-col gap-stack-form">
      <Field label="Teslim tarihi" description="Kargo bu tarihte çıkar.">
        <DatePicker locale="tr-TR" placeholder="Tarih seçin" />
      </Field>
      <Field label="Doğum tarihi" error="Tarih seçin.">
        <DatePicker locale="tr-TR" invalid />
      </Field>
      <DatePicker locale="tr-TR" disabled placeholder="Pasif tarih" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /Teslim tarihi/ });
    await expect(trigger).toHaveTextContent("Tarih seçin");
    await userEvent.click(trigger);
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getAllByRole("button", { name: /15/ })[0]);
    await expect(trigger).not.toHaveTextContent("Tarih seçin");
  },
};
