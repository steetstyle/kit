import { Combobox, Field } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { tr } from "react-day-picker/locale";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Combobox" } satisfies Meta;
export default meta;

const CITIES = ["Adana", "Ankara", "Çanakkale", "İstanbul", "İzmir", "Muğla", "Şanlıurfa", "Uşak"].map((c) => ({
  value: c.toLocaleLowerCase("tr"),
  label: c,
}));

export const ComboboxStory: StoryObj = {
  name: "Combobox",
  render: () => (
    <div className="flex w-72 flex-col gap-stack-form">
      <Field label="Şehir" description="Yazarak arayın.">
        <Combobox options={CITIES} placeholder="Şehir seçin" searchPlaceholder="Şehir ara…" emptyText="Şehir bulunamadı." />
      </Field>
      <Field label="Teslimat şehri" error="Bir şehir seçin.">
        <Combobox options={CITIES} invalid placeholder="Şehir seçin" />
      </Field>
      <Combobox options={CITIES} disabled defaultValue="izmir" aria-label="Pasif şehir" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getAllByRole("combobox")[0]);
    await userEvent.type(await screen.findByPlaceholderText("Şehir ara…"), "çan");
    await expect(screen.getByRole("option", { name: "Çanakkale" })).toBeVisible();
    await expect(screen.queryByRole("option", { name: "Ankara" })).toBeNull();
    await userEvent.click(screen.getByRole("option", { name: "Çanakkale" }));
    await expect(canvas.getAllByRole("combobox")[0]).toHaveTextContent("Çanakkale");
  },
};
