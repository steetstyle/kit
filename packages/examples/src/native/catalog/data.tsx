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
  Icon,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  Text,
} from "@kit/ui-native";
import { ChevronRightIcon, PackageIcon } from "lucide-react-native";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";
import { lira, ORDERS, PRODUCTS, statusTone, type Order } from "../../shared/data-demo";

// Phones show three columns; the order number is in the row id.
const columns: ColumnDef<Order>[] = [
  { accessorKey: "musteri", header: "Müşteri" },
  {
    accessorKey: "durum",
    header: "Durum",
    enableSorting: false,
    cell: ({ getValue }) => (
      <Badge tone={statusTone(getValue<Order["durum"]>())}>
        <Text>{getValue<string>()}</Text>
      </Badge>
    ),
  },
  { accessorKey: "tutar", header: "Tutar", meta: { align: "end" }, cell: ({ getValue }) => lira(getValue<number>()) },
];

export const card: NativeCases<"card"> = {
  Basic: () => (
    <Card>
      <CardHeader>
        <CardTitle>Bugünkü satış</CardTitle>
        <CardDescription>12 sipariş · İzmir şubesi</CardDescription>
      </CardHeader>
      <CardContent>
        <Text variant="h2">₺4.820,50</Text>
      </CardContent>
    </Card>
  ),
  Actions: () => (
    <Card>
      <CardHeader>
        <CardTitle>Mağazayı yayınla</CardTitle>
        <CardDescription>Müşteriler ürünlerinizi görebilir.</CardDescription>
      </CardHeader>
      <CardFooter className="gap-2">
        <Button>
          <Text>Yayınla</Text>
        </Button>
        <Button variant="ghost">
          <Text>Önizle</Text>
        </Button>
      </CardFooter>
    </Card>
  ),
};

export const item: NativeCases<"item"> = {
  Variants: () => (
    <View className="gap-3">
      {(["default", "outline", "muted"] as const).map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemMedia>
            <Avatar alt="Şule Yılmaz">
              <AvatarFallback>
                <Text>ŞY</Text>
              </AvatarFallback>
            </Avatar>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Şule Yılmaz ({variant})</ItemTitle>
            <ItemDescription>3 sipariş · İzmir</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="outline">
              <Text>Mesaj</Text>
            </Button>
          </ItemActions>
        </Item>
      ))}
    </View>
  ),
  Link: () => (
    <Item variant="outline" size="sm" onPress={() => {}} role="link">
      <ItemMedia>
        <Icon as={PackageIcon} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Sipariş no. 1042 kargoya verildi</ItemTitle>
      </ItemContent>
      <Icon as={ChevronRightIcon} className="text-on-surface-subtle" />
    </Item>
  ),
};

export const dataTable: NativeCases<"data-table"> = {
  Sortable: () => <DataTable aria-label="Siparişler" locale="tr-TR" columns={columns} data={ORDERS} pageSize={3} getRowId={(r) => r.id} />,
  Empty: () => <DataTable aria-label="Boş liste" columns={columns} data={[]} emptyText="Henüz sipariş yok." />,
};

export const carousel: NativeCases<"carousel"> = {
  Basic: () => (
    <Carousel>
      <CarouselContent>
        {PRODUCTS.map((t) => (
          <CarouselItem key={t}>
            <View className="h-40 items-center justify-center rounded-md bg-neutral-subtle">
              <Text variant="h3">{t}</Text>
            </View>
          </CarouselItem>
        ))}
      </CarouselContent>
      <View className="mt-2 flex-row justify-center gap-2">
        <CarouselPrevious />
        <CarouselNext />
      </View>
    </Carousel>
  ),
};
