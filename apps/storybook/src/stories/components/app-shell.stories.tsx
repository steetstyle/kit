import {
  Badge,
  type ColumnDef,
  DataTable,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomeIcon, PackageIcon, SettingsIcon, UsersIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/App shell" } satisfies Meta;
export default meta;

const NAV = [
  { label: "Panel", icon: HomeIcon, active: true },
  { label: "Siparişler", icon: PackageIcon },
  { label: "Müşteriler", icon: UsersIcon },
  { label: "Ayarlar", icon: SettingsIcon },
];

export const SidebarStory: StoryObj = {
  name: "Sidebar",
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
                {NAV.map(({ label, icon: Icon, active }) => (
                  <SidebarMenuItem key={label}>
                    <SidebarMenuButton isActive={active}>
                      <Icon />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <p className="px-2 text-caption text-on-surface-subtlest">Şule Yılmaz · Yönetici</p>
        </SidebarFooter>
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
    await userEvent.click(canvas.getByRole("button", { name: "Toggle sidebar" }));
    await expect(canvas.queryByRole("complementary", { name: "Ana gezinme" })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "Toggle sidebar" }));
    await expect(canvas.getByRole("complementary", { name: "Ana gezinme" })).toBeVisible();
  },
};

interface Order {
  id: string;
  musteri: string;
  sehir: string;
  tutar: number;
  durum: "Hazırlanıyor" | "Kargoda" | "Teslim edildi";
}

const ORDERS: Order[] = [
  { id: "1042", musteri: "Şule Yılmaz", sehir: "İzmir", tutar: 1249.9, durum: "Kargoda" },
  { id: "1043", musteri: "Çağla Işık", sehir: "Çanakkale", tutar: 389.5, durum: "Hazırlanıyor" },
  { id: "1044", musteri: "Ömer Şahin", sehir: "Şanlıurfa", tutar: 2150, durum: "Teslim edildi" },
  { id: "1045", musteri: "Gül Uçar", sehir: "Uşak", tutar: 74.25, durum: "Kargoda" },
  { id: "1046", musteri: "İlker Doğan", sehir: "İstanbul", tutar: 910, durum: "Hazırlanıyor" },
];

const columns: ColumnDef<Order>[] = [
  { accessorKey: "id", header: "No" },
  { accessorKey: "musteri", header: "Müşteri" },
  { accessorKey: "sehir", header: "Şehir" },
  {
    accessorKey: "durum",
    header: "Durum",
    enableSorting: false,
    cell: ({ getValue }) => {
      const v = getValue<Order["durum"]>();
      return <Badge tone={v === "Teslim edildi" ? "positive" : v === "Kargoda" ? "info" : "neutral"}>{v}</Badge>;
    },
  },
  { accessorKey: "tutar", header: "Tutar", cell: ({ getValue }) => `${getValue<number>().toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺` },
];

export const DataTableStory: StoryObj = {
  name: "Data table",
  render: () => (
    <div className="flex max-w-3xl flex-col gap-8">
      <DataTable aria-label="Siparişler" locale="tr-TR" columns={columns} data={ORDERS} pageSize={3} getRowId={(r) => r.id} />
      <DataTable aria-label="Boş liste" columns={columns} data={[]} emptyText="Henüz sipariş yok." />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole("table", { name: "Siparişler" });
    const rows = () => within(table).getAllByRole("row").slice(1);
    await expect(rows()).toHaveLength(3);
    await userEvent.click(within(table).getByRole("button", { name: "Müşteri" }));
    await expect(within(table).getByRole("columnheader", { name: "Müşteri" })).toHaveAttribute("aria-sort", "ascending");
    await expect(rows()[0]).toHaveTextContent("Çağla Işık");
    await userEvent.click(within(canvasElement).getAllByRole("button", { name: "Next" })[0]);
    await expect(rows()).toHaveLength(2);
    await expect(within(canvasElement).getByText("Henüz sipariş yok.")).toBeVisible();
  },
};
