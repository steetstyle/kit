import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuShortcut,
  SidebarRail,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomeIcon, PackageIcon, SearchIcon, SettingsIcon, UsersIcon } from "lucide-react";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";

const meta = { title: "Components/Sidebar" } satisfies Meta;
export default meta;

const NAV = [
  { label: "Panel", icon: HomeIcon, active: true },
  { label: "Siparişler", icon: PackageIcon, badge: "12" },
  { label: "Müşteriler", icon: UsersIcon },
  { label: "Ayarlar", icon: SettingsIcon },
];

export const SidebarStory: StoryObj = {
  name: "Overview",
  render: () => (
    <SidebarProvider className="h-96 min-h-0 overflow-hidden rounded-md border border-line">
      <Sidebar label="Ana gezinme" className="h-full">
        <SidebarHeader>
          <p className="px-2 text-heading-sm">Kahve Evi</p>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Yönetim</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <SearchIcon />
                    <span>Ara</span>
                    <SidebarMenuShortcut>⌘K</SidebarMenuShortcut>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {NAV.map(({ label, icon: Icon, active, badge }) => (
                  <SidebarMenuItem key={label}>
                    <SidebarMenuButton isActive={active}>
                      <Icon />
                      <span>{label}</span>
                      {badge ? <SidebarMenuBadge>{badge}</SidebarMenuBadge> : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton disabled>
                    <UsersIcon />
                    <span>Raporlar (yakında)</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <p className="px-2 text-caption text-on-surface-subtlest">Şule Yılmaz · Yönetici</p>
        </SidebarFooter>
        <SidebarRail label="Kenar çubuğunu boyutlandır" />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b border-line px-3">
          <SidebarTrigger />
          <h1 className="text-heading-sm">Panel</h1>
        </header>
        <div className="p-4 text-body-md text-on-surface-subtle">Ctrl + B ile de açıp kapatabilirsiniz.</div>
      </SidebarInset>
    </SidebarProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole("complementary", { name: "Ana gezinme" });
    await expect(nav).toBeVisible();
    await expect(within(nav).getByRole("button", { name: "Panel" })).toHaveAttribute("aria-current", "page");
    await expect(within(nav).getByRole("button", { name: /Siparişler/ })).toHaveTextContent("12");

    // The rail resizes between the sidebar-min and sidebar-max tokens; Enter goes back to the token width.
    const rail = within(nav).getByRole("separator", {
      name: "Kenar çubuğunu boyutlandır",
    });
    await waitFor(() => expect(rail).toHaveAttribute("aria-valuenow", "288"));
    await expect(rail).toHaveAttribute("aria-valuemin", "232");
    await expect(rail).toHaveAttribute("aria-valuemax", "420");
    rail.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(nav.getBoundingClientRect().width).toBe(304);
    await userEvent.keyboard("{End}");
    await expect(nav.getBoundingClientRect().width).toBe(420);
    await userEvent.keyboard("{Home}");
    await expect(nav.getBoundingClientRect().width).toBe(232);
    await userEvent.keyboard("{Enter}");
    await expect(nav.getBoundingClientRect().width).toBe(288);
    // Dragging by 40px widens it by 40px.
    const x = rail.getBoundingClientRect().x + 6;
    fireEvent.pointerDown(rail, { button: 0, clientX: x, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: x + 40, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: x + 40, pointerId: 1 });
    await expect(nav.getBoundingClientRect().width).toBe(328);

    await userEvent.click(canvas.getByRole("button", { name: "Toggle sidebar" }));
    await expect(canvas.queryByRole("complementary", { name: "Ana gezinme" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "Toggle sidebar" })).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(canvas.getByRole("button", { name: "Toggle sidebar" }));
    await expect(canvas.getByRole("complementary", { name: "Ana gezinme" })).toBeVisible();
  },
};
