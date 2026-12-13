import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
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
  SidebarMenuShortcut,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@kit/ui";
import { HomeIcon, PackageIcon, SearchIcon, SettingsIcon, UsersIcon } from "lucide-react";
import * as React from "react";
import type { WebCaseSet } from "../../shared/catalog";

const NAV = [
  { label: "Panel", icon: HomeIcon, active: true },
  { label: "Siparişler", icon: PackageIcon, badge: "12" },
  { label: "Müşteriler", icon: UsersIcon },
  { label: "Ayarlar", icon: SettingsIcon },
];

function PageList({ withEllipsis }: { withEllipsis?: boolean }) {
  const [page, setPage] = React.useState(2);
  const pages = withEllipsis ? [1, 2, 3] : [1, 2, 3, 4];
  const go = (p: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    setPage(Math.min(Math.max(p, 1), 12));
  };
  return (
    <Pagination aria-label={withEllipsis ? "Sayfalar (uzun)" : "Sayfalar"}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" onClick={go(page - 1)}>
            Önceki
          </PaginationPrevious>
        </PaginationItem>
        {pages.map((p) => (
          <PaginationItem key={p}>
            <PaginationLink href="#" isActive={p === page} onClick={go(p)}>
              {p}
            </PaginationLink>
          </PaginationItem>
        ))}
        {withEllipsis ? (
          <>
            <PaginationItem>
              <PaginationEllipsis label="Diğer sayfalar" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive={page === 12} onClick={go(12)}>
                12
              </PaginationLink>
            </PaginationItem>
          </>
        ) : null}
        <PaginationItem>
          <PaginationNext href="#" onClick={go(page + 1)}>
            Sonraki
          </PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

function OrderTabs({ variant }: { variant: "pill" | "line" }) {
  return (
    <Tabs defaultValue="siparisler" className="w-96">
      <TabsList variant={variant} aria-label={variant === "pill" ? "Kayıtlar" : "Kayıtlar (çizgi)"}>
        <TabsTrigger value="siparisler">Siparişler</TabsTrigger>
        <TabsTrigger value="musteriler">Müşteriler</TabsTrigger>
        <TabsTrigger value="iadeler" disabled>
          İadeler
        </TabsTrigger>
      </TabsList>
      <TabsContent value="siparisler" className="py-3 text-body-md">
        42 açık sipariş var.
      </TabsContent>
      <TabsContent value="musteriler" className="py-3 text-body-md">
        318 kayıtlı müşteri var.
      </TabsContent>
    </Tabs>
  );
}

export const breadcrumb: WebCaseSet<"breadcrumb"> = {
  Basic: () => (
    <Breadcrumb aria-label="Konum">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Siparişler</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Sipariş no. 1042</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
  Collapsed: () => (
    <Breadcrumb aria-label="Uzun konum">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Ana sayfa</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis label="Diğer sayfalar" />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#">Siparişler</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Şule Yılmaz</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  ),
};

export const navigationMenu: WebCaseSet<"navigation-menu"> = {
  Menu: () => (
    <div className="h-64">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Ürünler</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-72 gap-1">
                <li>
                  <NavigationMenuLink href="#kahve">
                    <span className="text-label">Çekirdek kahve</span>
                    <span className="text-caption text-on-surface-subtle">250 g paketler.</span>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#cay">
                    <span className="text-label">Rize çayı</span>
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
};

export const pagination: WebCaseSet<"pagination"> = {
  Pages: () => <PageList />,
  Ellipsis: () => <PageList withEllipsis />,
};

export const tabs: WebCaseSet<"tabs"> = {
  Pill: () => <OrderTabs variant="pill" />,
  Line: () => <OrderTabs variant="line" />,
};

export const sidebar: WebCaseSet<"sidebar"> = {
  Menu: () => (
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
};
