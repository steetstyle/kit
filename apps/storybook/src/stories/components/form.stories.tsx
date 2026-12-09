import { Checkbox, Field, Input, Label, RadioGroup, RadioGroupItem, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Textarea } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Form" } satisfies Meta;
export default meta;

export const Fields: StoryObj = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-stack-form">
      <Field label="Ad soyad" required description="Faturada görünür.">
        <Input placeholder="Şule Yılmaz" />
      </Field>
      <Field label="E-posta" error="Geçerli bir e-posta adresi yazın.">
        <Input type="email" defaultValue="sule@" />
      </Field>
      <Field label="Pasif alan">
        <Input disabled defaultValue="Değiştirilemez" />
      </Field>
      <Field label="Not">
        <Textarea />
      </Field>
      <Field label="Teslimat şehri" required error="Bir şehir seçin.">
        <Select>
          <SelectTrigger><SelectValue placeholder="Şehir seçin" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="istanbul">İstanbul</SelectItem>
            <SelectItem value="izmir">İzmir</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const email = canvas.getByLabelText("E-posta");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription("Geçerli bir e-posta adresi yazın.");
    // Field reaches the Select trigger through Select.
    const city = canvas.getByRole("combobox", { name: /Teslimat şehri/ });
    await expect(city).toHaveAttribute("aria-invalid", "true");
    await expect(city).toHaveAttribute("aria-required", "true");
    await expect(city).toHaveAccessibleDescription("Bir şehir seçin.");
  },
};

export const Choices: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2"><Checkbox id="c1" defaultChecked /><Label htmlFor="c1">Seçili</Label></div>
      <div className="flex items-center gap-2"><Checkbox id="c2" checked="indeterminate" /><Label htmlFor="c2">Kısmen</Label></div>
      <div className="flex items-center gap-2"><Checkbox id="c3" disabled /><Label htmlFor="c3">Pasif</Label></div>
      <RadioGroup defaultValue="a" aria-label="Kargo">
        <div className="flex items-center gap-2"><RadioGroupItem value="a" id="r1" /><Label htmlFor="r1">Standart</Label></div>
        <div className="flex items-center gap-2"><RadioGroupItem value="b" id="r2" /><Label htmlFor="r2">Hızlı</Label></div>
      </RadioGroup>
      <div className="flex items-center gap-2"><Switch id="s1" defaultChecked /><Label htmlFor="s1">Bildirimler</Label></div>
      <Field label="Şehir" className="max-w-xs">
        <Select defaultValue="izmir">
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="istanbul">İstanbul</SelectItem>
            <SelectItem value="izmir">İzmir</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    </div>
  ),
};
