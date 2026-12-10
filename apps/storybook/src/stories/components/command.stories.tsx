import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarIcon, PackageIcon, SettingsIcon } from "lucide-react";
import * as React from "react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Command" } satisfies Meta;
export default meta;

export const CommandStory: StoryObj = {
  name: "Overview",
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
