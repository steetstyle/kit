import { Menubar, MenubarCheckboxItem, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Menubar" } satisfies Meta;
export default meta;

export const MenubarStory: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="h-48">
      <Menubar aria-label="Uygulama menüsü">
        <MenubarMenu>
          <MenubarTrigger>Dosya</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Yeni sipariş <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>Dışa aktar</MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive">Çıkış</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Görünüm</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked>Kenar çubuğu</MenubarCheckboxItem>
            <MenubarCheckboxItem>Kompakt yoğunluk</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("menuitem", { name: "Dosya" }));
    await waitFor(async () => expect(await screen.findByRole("menuitem", { name: /Yeni sipariş/ })).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};

export const MenubarCheckboxStory: StoryObj = {
  name: "Menubar checkbox items",
  render: MenubarStory.render,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("menuitem", { name: "Görünüm" }));
    const side = await screen.findByRole("menuitemcheckbox", {
      name: "Kenar çubuğu",
    });
    await waitFor(() => expect(side).toBeVisible());
    await expect(side).toHaveAttribute("aria-checked", "true");
    await expect(screen.getByRole("menuitemcheckbox", { name: "Kompakt yoğunluk" })).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("{Escape}");
  },
};
