import {
  Button,
  Calendar,
  Combobox,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  DatePicker,
  Field,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_DIGITS,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarIcon, PackageIcon, SettingsIcon } from "lucide-react";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import { tr } from "react-day-picker/locale";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Pickers" } satisfies Meta;
export default meta;

const CITIES = ["Adana", "Ankara", "Çanakkale", "İstanbul", "İzmir", "Muğla", "Şanlıurfa", "Uşak"].map((c) => ({ value: c.toLocaleLowerCase("tr"), label: c }));

export const CalendarStory: StoryObj = {
  name: "Calendar",
  render: function Render() {
    const [day, setDay] = React.useState<Date | undefined>(new Date(2026, 11, 10));
    const [range, setRange] = React.useState<DateRange | undefined>({ from: new Date(2026, 11, 14), to: new Date(2026, 11, 18) });
    return (
      <div className="flex flex-wrap items-start gap-6">
        <Calendar mode="single" locale={tr} weekStartsOn={1} defaultMonth={day} selected={day} onSelect={setDay} labels={{ labelNav: () => "Tek gün takvimi" }} className="rounded-md border border-line" />
        <Calendar mode="range" locale={tr} weekStartsOn={1} defaultMonth={range?.from} selected={range} onSelect={setRange} labels={{ labelNav: () => "Tarih aralığı takvimi" }} className="rounded-md border border-line" />
        <Calendar mode="single" locale={tr} defaultMonth={new Date(2026, 11, 1)} disabled={{ before: new Date(2026, 11, 5) }} labels={{ labelNav: () => "Sınırlı takvim" }} className="rounded-md border border-line" />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const calendar = within(canvasElement).getAllByRole("grid")[0];
    const day = within(calendar).getByRole("button", { name: /12 Aralık 2026/ });
    await userEvent.click(day);
    await expect(day.parentElement).toHaveAttribute("aria-selected", "true");
  },
};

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

export const CommandStory: StoryObj = {
  name: "Command",
  render: function Render() {
    const [open, setOpen] = React.useState(false);
    return (
      <div className="flex flex-col gap-6">
        <Command className="w-96 border border-line">
          <CommandInput placeholder="Komut ara…" />
          <CommandList>
            <CommandEmpty>Sonuç yok.</CommandEmpty>
            <CommandGroup heading="Siparişler">
              <CommandItem>
                <PackageIcon />
                Yeni sipariş
                <CommandShortcut>⌘N</CommandShortcut>
              </CommandItem>
              <CommandItem>Siparişleri dışa aktar</CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Ayarlar">
              <CommandItem>
                <SettingsIcon />
                Şirket bilgileri
              </CommandItem>
              <CommandItem disabled>Fatura (yakında)</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
        <div>
          <Button variant="outline" onClick={() => setOpen(true)}>
            <CalendarIcon />
            Komut paletini aç
          </Button>
          <CommandDialog open={open} onOpenChange={setOpen}>
            <CommandInput placeholder="Komut yazın…" />
            <CommandList>
              <CommandEmpty>Sonuç yok.</CommandEmpty>
              <CommandGroup heading="Sayfalar">
                <CommandItem onSelect={() => setOpen(false)}>Siparişler</CommandItem>
                <CommandItem onSelect={() => setOpen(false)}>Müşteriler</CommandItem>
              </CommandGroup>
            </CommandList>
          </CommandDialog>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getAllByPlaceholderText("Komut ara…")[0], "şirket");
    await expect(canvas.getByRole("option", { name: /Şirket bilgileri/ })).toBeVisible();
    await expect(canvas.queryByRole("option", { name: /Yeni sipariş/ })).toBeNull();
    await userEvent.clear(canvas.getAllByPlaceholderText("Komut ara…")[0]);
    await userEvent.type(canvas.getAllByPlaceholderText("Komut ara…")[0], "zzzz");
    await expect(canvas.getByText("Sonuç yok.")).toBeVisible();
    // The accessibility check runs after this function; an empty listbox has no options to pass it.
    await userEvent.clear(canvas.getAllByPlaceholderText("Komut ara…")[0]);
  },
};

export const InputOTPStory: StoryObj = {
  name: "Input OTP",
  render: () => (
    <div className="flex flex-col gap-stack-form">
      <Field label="Doğrulama kodu" description="SMS ile gelen 6 haneli kod.">
        <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </Field>
      <Field label="Hatalı kod" error="Kod yanlış, tekrar deneyin.">
        <InputOTP maxLength={4} value="1234" onChange={() => {}} aria-invalid>
          <InputOTPGroup>
            {[0, 1, 2, 3].map((i) => (
              <InputOTPSlot key={i} index={i} aria-invalid />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </Field>
      <InputOTP maxLength={4} disabled aria-label="Pasif kod">
        <InputOTPGroup>
          {[0, 1, 2, 3].map((i) => (
            <InputOTPSlot key={i} index={i} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getAllByRole("textbox")[0];
    await userEvent.type(input, "12ab34");
    await expect(input).toHaveValue("1234");
  },
};
