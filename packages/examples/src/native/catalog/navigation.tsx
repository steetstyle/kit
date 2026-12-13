import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Icon,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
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
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
} from "@kit/ui-native";
import { HomeIcon, PackageIcon, SettingsIcon, UsersIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";

const NAV = [
  { label: "Panel", icon: HomeIcon },
  { label: "Siparişler", icon: PackageIcon, badge: "12" },
  { label: "Müşteriler", icon: UsersIcon },
  { label: "Ayarlar", icon: SettingsIcon },
];

function PageList({ withEllipsis }: { withEllipsis?: boolean }) {
  const [page, setPage] = React.useState(2);
  const pages = withEllipsis ? [1, 2, 3] : [1, 2, 3, 4];
  const go = (p: number) => () => setPage(Math.min(Math.max(p, 1), 12));
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious onPress={go(page - 1)}>Önceki</PaginationPrevious>
        </PaginationItem>
        {pages.map((p) => (
          <PaginationItem key={p}>
            <PaginationLink isActive={p === page} onPress={go(p)}>
              <Text>{p}</Text>
            </PaginationLink>
          </PaginationItem>
        ))}
        {withEllipsis ? (
          <>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink isActive={page === 12} onPress={go(12)}>
                <Text>12</Text>
              </PaginationLink>
            </PaginationItem>
          </>
        ) : null}
        <PaginationItem>
          <PaginationNext onPress={go(page + 1)}>Sonraki</PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

function OrderTabs({ variant }: { variant: "pill" | "line" }) {
  const [tab, setTab] = React.useState("siparisler");
  return (
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList variant={variant}>
        <TabsTrigger value="siparisler">
          <Text>Siparişler</Text>
        </TabsTrigger>
        <TabsTrigger value="musteriler">
          <Text>Müşteriler</Text>
        </TabsTrigger>
        <TabsTrigger value="iadeler" disabled>
          <Text>İadeler</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="siparisler" className="py-3">
        <Text>42 açık sipariş var.</Text>
      </TabsContent>
      <TabsContent value="musteriler" className="py-3">
        <Text>318 kayıtlı müşteri var.</Text>
      </TabsContent>
    </Tabs>
  );
}

function ProductMenu() {
  const [menu, setMenu] = React.useState<string | undefined>();
  return (
    <NavigationMenu value={menu} onValueChange={setMenu}>
      <NavigationMenuList>
        <NavigationMenuItem value="urunler">
          <NavigationMenuTrigger>
            <Text>Ürünler</Text>
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink>
              <Text variant="label">Çekirdek kahve</Text>
              <Text className="text-caption text-on-surface-subtle">250 g paketler.</Text>
            </NavigationMenuLink>
            <NavigationMenuLink>
              <Text variant="label">Rize çayı</Text>
              <Text className="text-caption text-on-surface-subtle">Filiz çay, 500 g.</Text>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function AdminSidebar() {
  const [active, setActive] = React.useState("Panel");
  return (
    <View className="h-96 overflow-hidden rounded-md border border-line">
      <SidebarProvider>
        <Sidebar label="Ana gezinme" className="w-56">
          <SidebarHeader>
            <Text variant="h3" className="px-2">
              Kahve Evi
            </Text>
          </SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Yönetim</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV.map(({ label, icon, badge }) => (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton isActive={active === label} onPress={() => setActive(label)}>
                        <Icon as={icon} />
                        <Text className="flex-1">{label}</Text>
                        {badge ? <SidebarMenuBadge>{badge}</SidebarMenuBadge> : null}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                  <SidebarMenuItem>
                    <SidebarMenuButton disabled>
                      <Icon as={UsersIcon} />
                      <Text>Raporlar (yakında)</Text>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <Text className="px-2 text-caption text-on-surface-subtlest">Şule Yılmaz · Yönetici</Text>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <View className="h-14 flex-row items-center gap-2 border-b border-line px-3">
            <SidebarTrigger />
            <Text variant="h3">{active}</Text>
          </View>
        </SidebarInset>
      </SidebarProvider>
    </View>
  );
}

export const breadcrumb: NativeCases<"breadcrumb"> = {
  Basic: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink onPress={() => {}}>
            <Text>Siparişler</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Sipariş no. 1042</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  Collapsed: () => (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink onPress={() => {}}>
            <Text>Ana sayfa</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink onPress={() => {}}>
            <Text>Siparişler</Text>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Şule Yılmaz</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};

export const navigationMenu: NativeCases<"navigation-menu"> = {
  Menu: () => <ProductMenu />,
};

export const pagination: NativeCases<"pagination"> = {
  Pages: () => <PageList />,
  Ellipsis: () => <PageList withEllipsis />,
};

export const tabs: NativeCases<"tabs"> = {
  Pill: () => <OrderTabs variant="pill" />,
  Line: () => <OrderTabs variant="line" />,
};

export const sidebar: NativeCases<"sidebar"> = {
  Menu: () => <AdminSidebar />,
};
