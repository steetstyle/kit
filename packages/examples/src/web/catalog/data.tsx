import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type ColumnDef,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  DataTable,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@kit/ui";
import { ChevronRightIcon, PackageIcon } from "lucide-react";
import type { WebCaseSet } from "../../shared/catalog";
import { lira, ORDERS, PRODUCTS, statusTone, type Order } from "../../shared/data-demo";

const columns: ColumnDef<Order>[] = [
  { accessorKey: "id", header: "No" },
  { accessorKey: "musteri", header: "Müşteri" },
  { accessorKey: "sehir", header: "Şehir" },
  { accessorKey: "durum", header: "Durum", enableSorting: false, cell: ({ getValue }) => <Badge tone={statusTone(getValue<Order["durum"]>())}>{getValue<string>()}</Badge> },
  { accessorKey: "tutar", header: "Tutar", meta: { align: "end" }, cell: ({ getValue }) => lira(getValue<number>()) },
];

export const card: WebCaseSet<"card"> = {
  Basic: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Bugünkü satış</CardTitle>
        <CardDescription>12 sipariş · İzmir şubesi</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-heading-lg text-on-surface">₺4.820,50</p>
      </CardContent>
    </Card>
  ),
  Actions: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Mağazayı yayınla</CardTitle>
        <CardDescription>Müşteriler ürünlerinizi görebilir.</CardDescription>
      </CardHeader>
      <CardFooter className="gap-2">
        <Button>Yayınla</Button>
        <Button variant="ghost">Önizle</Button>
      </CardFooter>
    </Card>
  ),
};

export const item: WebCaseSet<"item"> = {
  Variants: () => (
    <div className="flex max-w-lg flex-col gap-3">
      {(["default", "outline", "muted"] as const).map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemMedia>
            <Avatar>
              <AvatarFallback>ŞY</AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Şule Yılmaz ({variant})</ItemTitle>
            <ItemDescription>3 sipariş · İzmir</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="outline">
              Mesaj
            </Button>
          </ItemActions>
        </Item>
      ))}
    </div>
  ),
  Link: () => (
    <Item variant="outline" size="sm" asChild className="max-w-lg">
      <a href="/siparisler/1042">
        <ItemMedia>
          <PackageIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Sipariş no. 1042 kargoya verildi</ItemTitle>
        </ItemContent>
        <ChevronRightIcon aria-hidden className="size-icon-md text-on-surface-subtle" />
      </a>
    </Item>
  ),
};

export const table: WebCaseSet<"table"> = {
  Basic: () => (
    <Table className="max-w-xl">
      <TableCaption>Son siparişler</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>No</TableHead>
          <TableHead>Müşteri</TableHead>
          <TableHead className="text-right">Tutar</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ORDERS.slice(0, 3).map((o) => (
          <TableRow key={o.id}>
            <TableCell>{o.id}</TableCell>
            <TableCell>{o.musteri}</TableCell>
            <TableCell className="text-right">{lira(o.tutar)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Toplam</TableCell>
          <TableCell className="text-right">{lira(ORDERS.slice(0, 3).reduce((s, o) => s + o.tutar, 0))}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

export const dataTable: WebCaseSet<"data-table"> = {
  Sortable: () => <DataTable className="max-w-3xl" aria-label="Siparişler" locale="tr-TR" columns={columns} data={ORDERS} pageSize={3} getRowId={(r) => r.id} />,
  Empty: () => <DataTable className="max-w-3xl" aria-label="Boş liste" columns={columns} data={[]} emptyText="Henüz sipariş yok." />,
};

export const carousel: WebCaseSet<"carousel"> = {
  Basic: () => (
    <div className="px-14">
      <Carousel className="w-full max-w-xs" aria-label="Ürünler">
        <CarouselContent>
          {PRODUCTS.map((t) => (
            <CarouselItem key={t}>
              <Card>
                <CardContent className="flex aspect-square items-center justify-center text-heading-md">{t}</CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
};
