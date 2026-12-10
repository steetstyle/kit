import {
  Avatar,
  AvatarFallback,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Menus" } satisfies Meta;
export default meta;

export const HoverCardStory: StoryObj = {
  name: "Hover card",
  render: () => (
    <div className="flex h-40 items-start">
      <HoverCard openDelay={0} closeDelay={0}>
        <HoverCardTrigger asChild>
          <a href="#sule" className="text-label text-on-surface-brand underline">
            @şule.yılmaz
          </a>
        </HoverCardTrigger>
        <HoverCardContent>
          <div className="flex gap-3">
            <Avatar>
              <AvatarFallback>ŞY</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1">
              <p className="text-label font-medium">Şule Yılmaz</p>
              <p className="text-body-md text-on-surface-subtle">İzmir · 42 sipariş · 2023'ten beri müşteri</p>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole("link", { name: "@şule.yılmaz" }));
    await waitFor(async () => expect(await screen.findByText(/42 sipariş/)).toBeVisible());
  },
};

export const ContextMenuStory: StoryObj = {
  name: "Context menu",
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-72 items-center justify-center rounded-md border border-dashed border-line text-body-md text-on-surface-subtle">
        Siparişe sağ tıklayın
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuLabel>Sipariş 1042</ContextMenuLabel>
        <ContextMenuItem>
          Ayrıntıları aç
          <ContextMenuShortcut>↵</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuCheckboxItem checked>Kargoya hazır</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Siparişi iptal et</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  play: async ({ canvasElement }) => {
    const area = within(canvasElement).getByText("Siparişe sağ tıklayın");
    // kit-allow: user-event key syntax, not a class
    await userEvent.pointer({ keys: "[MouseRight]", target: area });
    await waitFor(async () => expect(await screen.findByRole("menuitem", { name: /Ayrıntıları aç/ })).toBeVisible());
    await expect(screen.getByRole("menuitemcheckbox", { name: "Kargoya hazır" })).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Escape}");
  },
};

export const MenubarStory: StoryObj = {
  name: "Menubar",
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
    const side = await screen.findByRole("menuitemcheckbox", { name: "Kenar çubuğu" });
    await waitFor(() => expect(side).toBeVisible());
    await expect(side).toHaveAttribute("aria-checked", "true");
    await expect(screen.getByRole("menuitemcheckbox", { name: "Kompakt yoğunluk" })).toHaveAttribute("aria-checked", "false");
    await userEvent.keyboard("{Escape}");
  },
};

export const NavigationMenuStory: StoryObj = {
  name: "Navigation menu",
  render: () => (
    <div className="h-64">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Ürünler</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-72 gap-1">
                <li>
                  <NavigationMenuLink href="#kahve">
                    <span className="text-label font-medium">Çekirdek kahve</span>
                    <span className="text-caption text-on-surface-subtle">Taze kavrulmuş, 250 g paketler.</span>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#cay">
                    <span className="text-label font-medium">Rize çayı</span>
                    <span className="text-caption text-on-surface-subtle">Filiz çay, 500 g.</span>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#hakkimizda" className={navigationMenuTriggerStyle()}>
              Hakkımızda
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Ürünler" }));
    await waitFor(async () => expect(await screen.findByRole("link", { name: /Rize çayı/ })).toBeVisible());
    // Radix leaves focus guards that axe flags while the panel is open.
    await userEvent.keyboard("{Escape}");
  },
};
