import { Badge, type ColumnDef, DataTable } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Data table" } satisfies Meta;
export default meta;

interface Order {
  id: string;
  musteri: string;
  sehir: string;
  tutar: number;
  durum: "Hazırlanıyor" | "Kargoda" | "Teslim edildi";
}

const ORDERS: Order[] = [
  {
    id: "1042",
    musteri: "Şule Yılmaz",
    sehir: "İzmir",
    tutar: 1249.9,
    durum: "Kargoda",
  },
  {
    id: "1043",
    musteri: "Çağla Işık",
    sehir: "Çanakkale",
    tutar: 389.5,
    durum: "Hazırlanıyor",
  },
  {
    id: "1044",
    musteri: "Ömer Şahin",
    sehir: "Şanlıurfa",
    tutar: 2150,
    durum: "Teslim edildi",
  },
  {
    id: "1045",
    musteri: "Gül Uçar",
    sehir: "Uşak",
    tutar: 74.25,
    durum: "Kargoda",
  },
  {
    id: "1046",
    musteri: "İlker Doğan",
    sehir: "İstanbul",
    tutar: 910,
    durum: "Hazırlanıyor",
  },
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
  {
    accessorKey: "tutar",
    header: "Tutar",
    cell: ({ getValue }) => `${getValue<number>().toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ₺`,
  },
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
    const table = within(canvasElement).getByRole("table", {
      name: "Siparişler",
    });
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
