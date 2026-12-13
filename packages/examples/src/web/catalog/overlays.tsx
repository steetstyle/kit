import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Avatar,
  AvatarFallback,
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
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Field,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Switch,
  Label,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@kit/ui";
import { InfoIcon, PackageIcon, SettingsIcon } from "lucide-react";
import * as React from "react";
import type { WebCaseSet } from "../../shared/catalog";

function Basket({ direction }: { direction: "bottom" | "right" }) {
  return (
    <Drawer direction={direction}>
      <DrawerTrigger asChild>
        <Button variant="outline">{direction === "bottom" ? "Sepeti aç" : "Yandan aç"}</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Sepetim</DrawerTitle>
          <DrawerDescription>2 ürün · 1.249,90 ₺</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Ödemeye geç</Button>
          <DrawerClose asChild>
            <Button variant="outline">Alışverişe devam et</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function Filters({ side }: { side: "right" | "bottom" }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">{side === "right" ? "Filtreler" : "Alttan aç"}</Button>
      </SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Filtreler</SheetTitle>
          <SheetDescription>Siparişleri duruma göre süzün.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <Button>Uygula</Button>
          <SheetClose asChild>
            <Button variant="outline">Vazgeç</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function MenuCheckboxes() {
  const [bar, setBar] = React.useState(true);
  const [compact, setCompact] = React.useState(false);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Görünüm</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Göster</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={bar} onCheckedChange={setBar}>
          Kenar çubuğu
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={compact} onCheckedChange={setCompact}>
          Kompakt
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MenuRadio() {
  const [sort, setSort] = React.useState("yeni");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Sırala</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="yeni">En yeni</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="eski">En eski</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="tutar">Tutar</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Palette() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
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
    </>
  );
}

export const dialog: WebCaseSet<"dialog"> = {
  Confirm: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Siparişi iptal et</Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Sipariş iptal edilsin mi?</DialogTitle>
          <DialogDescription>Bu işlem geri alınamaz.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Vazgeç</Button>
          </DialogClose>
          <Button variant="destructive">İptal et</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  Form: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Adresi düzenle</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Teslimat adresi</DialogTitle>
          <DialogDescription>Kargo bu adrese gider.</DialogDescription>
        </DialogHeader>
        <Field label="Alıcı">
          <Input defaultValue="Şule Yılmaz" />
        </Field>
        <Field label="Şehir">
          <Input defaultValue="İzmir" />
        </Field>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Vazgeç</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Kaydet</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const alertDialog: WebCaseSet<"alert-dialog"> = {
  Destructive: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive-outline">Mağazayı sil</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Mağaza silinsin mi?</AlertDialogTitle>
          <AlertDialogDescription>Tüm kayıtlar kalıcı olarak silinir.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Vazgeç</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Kalıcı olarak sil</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  Neutral: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Oturumu kapat</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Oturum kapatılsın mı?</AlertDialogTitle>
          <AlertDialogDescription>Tekrar giriş yapmanız gerekir.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Vazgeç</AlertDialogCancel>
          <AlertDialogAction>Kapat</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const drawer: WebCaseSet<"drawer"> = {
  Bottom: () => <Basket direction="bottom" />,
  Side: () => <Basket direction="right" />,
};

export const sheet: WebCaseSet<"sheet"> = {
  Right: () => <Filters side="right" />,
  Bottom: () => <Filters side="bottom" />,
};

export const popover: WebCaseSet<"popover"> = {
  Text: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Kargo bilgisi</Button>
      </PopoverTrigger>
      <PopoverContent>
        <p className="text-body-md">İstanbul içi ertesi gün teslim.</p>
      </PopoverContent>
    </Popover>
  ),
  Form: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Bildirim ayarı</Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="flex items-center gap-2">
          <Switch id="pop-sms" defaultChecked />
          <Label htmlFor="pop-sms">SMS ile bildir</Label>
        </div>
      </PopoverContent>
    </Popover>
  ),
};

export const hoverCard: WebCaseSet<"hover-card"> = {
  Profile: () => (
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
            <p className="text-label">Şule Yılmaz</p>
            <p className="text-body-md text-on-surface-subtle">İzmir · 42 sipariş</p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};

export const tooltip: WebCaseSet<"tooltip"> = {
  Text: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">Üzerine gelin</Button>
      </TooltipTrigger>
      <TooltipContent>Kısa ipucu</TooltipContent>
    </Tooltip>
  ),
  Icon: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Bilgi">
          <InfoIcon />
        </Button>
      </TooltipTrigger>
      <TooltipContent>KDV dahil</TooltipContent>
    </Tooltip>
  ),
};

export const dropdownMenu: WebCaseSet<"dropdown-menu"> = {
  Actions: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">İşlemler</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Düzenle</DropdownMenuItem>
        <DropdownMenuItem>Kopyala</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Sil</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  Checkboxes: () => <MenuCheckboxes />,
  Radio: () => <MenuRadio />,
  Submenu: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Paylaş</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Bağlantıyı kopyala</DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Gönder</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>E-posta</DropdownMenuItem>
            <DropdownMenuItem>SMS</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const contextMenu: WebCaseSet<"context-menu"> = {
  Actions: () => (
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
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Siparişi iptal et</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  Checkboxes: () => (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-32 w-72 items-center justify-center rounded-md border border-dashed border-line text-body-md text-on-surface-subtle">
        Ürüne sağ tıklayın
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuCheckboxItem checked>Kargoya hazır</ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem>Hediye paketi</ContextMenuCheckboxItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

export const menubar: WebCaseSet<"menubar"> = {
  Menus: () => (
    <Menubar aria-label="Dosya menüsü">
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
        <MenubarTrigger>Düzen</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Geri al</MenubarItem>
          <MenubarItem>Yinele</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
  Checkboxes: () => (
    <Menubar aria-label="Görünüm menüsü">
      <MenubarMenu>
        <MenubarTrigger>Görünüm</MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked>Kenar çubuğu</MenubarCheckboxItem>
          <MenubarCheckboxItem>Kompakt yoğunluk</MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
};

export const command: WebCaseSet<"command"> = {
  Inline: () => (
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
  ),
  Dialog: () => <Palette />,
};
