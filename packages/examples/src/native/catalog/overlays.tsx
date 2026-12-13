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
  Icon,
  Input,
  Label,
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
  Switch,
  Text,
} from "@kit/ui-native";
import { PackageIcon, SettingsIcon } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";
import type { NativeCases } from "../../shared/catalog";

const pressArea = "h-32 items-center justify-center rounded-md border border-dashed border-line";

function Basket({ direction }: { direction: "bottom" | "right" }) {
  return (
    <Drawer direction={direction}>
      <DrawerTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>{direction === "bottom" ? "Sepeti aç" : "Yandan aç"}</Text>
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Sepetim</DrawerTitle>
          <DrawerDescription>2 ürün · 1.249,90 ₺</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>
            <Text>Ödemeye geç</Text>
          </Button>
          <DrawerClose asChild>
            <Button variant="outline">
              <Text>Alışverişe devam et</Text>
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function MenuCheckboxes() {
  const [bar, setBar] = React.useState(true);
  const [compact, setCompact] = React.useState(false);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>Görünüm</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Göster</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={bar} onCheckedChange={setBar} closeOnPress={false}>
          <Text>Kenar çubuğu</Text>
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={compact} onCheckedChange={setCompact} closeOnPress={false}>
          <Text>Kompakt</Text>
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
        <Button variant="outline" className="self-start">
          <Text>Sırala</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          {[
            ["yeni", "En yeni"],
            ["eski", "En eski"],
            ["tutar", "Tutar"],
          ].map(([v, l]) => (
            <DropdownMenuRadioItem key={v} value={v}>
              <Text>{l}</Text>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ContextChecks() {
  const [ready, setReady] = React.useState(true);
  const [gift, setGift] = React.useState(false);
  return (
    <ContextMenu>
      <ContextMenuTrigger className={pressArea}>
        <Text className="text-on-surface-subtle">Ürüne basılı tutun</Text>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuCheckboxItem checked={ready} onCheckedChange={setReady} closeOnPress={false}>
          <Text>Kargoya hazır</Text>
        </ContextMenuCheckboxItem>
        <ContextMenuCheckboxItem checked={gift} onCheckedChange={setGift} closeOnPress={false}>
          <Text>Hediye paketi</Text>
        </ContextMenuCheckboxItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

function MenubarChecks() {
  const [bar, setBar] = React.useState(true);
  const [compact, setCompact] = React.useState(false);
  return (
    <Menubar aria-label="Görünüm menüsü">
      <MenubarMenu value="gorunum">
        <MenubarTrigger>
          <Text>Görünüm</Text>
        </MenubarTrigger>
        <MenubarContent>
          <MenubarCheckboxItem checked={bar} onCheckedChange={setBar} closeOnPress={false}>
            <Text>Kenar çubuğu</Text>
          </MenubarCheckboxItem>
          <MenubarCheckboxItem checked={compact} onCheckedChange={setCompact} closeOnPress={false}>
            <Text>Kompakt yoğunluk</Text>
          </MenubarCheckboxItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

function Palette() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button variant="outline" className="self-start" onPress={() => setOpen(true)}>
        <Text>Komut paletini aç</Text>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Komut paleti" description="Bir komut arayın">
        <CommandInput placeholder="Komut yazın…" />
        <CommandList>
          <CommandEmpty>Sonuç yok.</CommandEmpty>
          <CommandGroup heading="Sayfalar">
            <CommandItem value="Siparişler" onSelect={() => setOpen(false)}>
              <Text>Siparişler</Text>
            </CommandItem>
            <CommandItem value="Müşteriler" onSelect={() => setOpen(false)}>
              <Text>Müşteriler</Text>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}

function Sms() {
  const [on, setOn] = React.useState(true);
  return (
    <View className="flex-row items-center gap-2">
      <Switch checked={on} onCheckedChange={setOn} aria-labelledby="pop-sms" />
      <Label nativeID="pop-sms" onPress={() => setOn((v) => !v)}>
        SMS ile bildir
      </Label>
    </View>
  );
}

export const dialog: NativeCases<"dialog"> = {
  Confirm: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>Siparişi iptal et</Text>
        </Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Sipariş iptal edilsin mi?</DialogTitle>
          <DialogDescription>Bu işlem geri alınamaz.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">
              <Text>Vazgeç</Text>
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="destructive">
              <Text>İptal et</Text>
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  Form: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>Adresi düzenle</Text>
        </Button>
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
            <Button variant="ghost">
              <Text>Vazgeç</Text>
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>
              <Text>Kaydet</Text>
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const alertDialog: NativeCases<"alert-dialog"> = {
  Destructive: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive-outline" className="self-start">
          <Text>Mağazayı sil</Text>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Mağaza silinsin mi?</AlertDialogTitle>
          <AlertDialogDescription>Tüm kayıtlar kalıcı olarak silinir.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Vazgeç</Text>
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive">
            <Text>Kalıcı olarak sil</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  Neutral: () => (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>Oturumu kapat</Text>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Oturum kapatılsın mı?</AlertDialogTitle>
          <AlertDialogDescription>Tekrar giriş yapmanız gerekir.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Vazgeç</Text>
          </AlertDialogCancel>
          <AlertDialogAction>
            <Text>Kapat</Text>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const drawer: NativeCases<"drawer"> = {
  Bottom: () => <Basket direction="bottom" />,
  Side: () => <Basket direction="right" />,
};

export const popover: NativeCases<"popover"> = {
  Text: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>Kargo bilgisi</Text>
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <Text>İstanbul içi ertesi gün teslim.</Text>
      </PopoverContent>
    </Popover>
  ),
  Form: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>Bildirim ayarı</Text>
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <Sms />
      </PopoverContent>
    </Popover>
  ),
};

export const hoverCard: NativeCases<"hover-card"> = {
  Profile: () => (
    <HoverCard>
      <HoverCardTrigger className="self-start">
        <Text className="text-label text-on-surface-brand underline">@şule.yılmaz</Text>
      </HoverCardTrigger>
      <HoverCardContent>
        <View className="flex-row gap-3">
          <Avatar alt="Şule Yılmaz">
            <AvatarFallback>
              <Text>ŞY</Text>
            </AvatarFallback>
          </Avatar>
          <View className="gap-1">
            <Text variant="label">Şule Yılmaz</Text>
            <Text className="text-on-surface-subtle">İzmir · 42 sipariş</Text>
          </View>
        </View>
      </HoverCardContent>
    </HoverCard>
  ),
};

export const dropdownMenu: NativeCases<"dropdown-menu"> = {
  Actions: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>İşlemler</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>
          <Text>Düzenle</Text>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Text>Kopyala</Text>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Text className="text-on-surface-negative">Sil</Text>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  Checkboxes: () => <MenuCheckboxes />,
  Radio: () => <MenuRadio />,
  Submenu: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="self-start">
          <Text>Paylaş</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuItem>
          <Text>Bağlantıyı kopyala</Text>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Text>Gönder</Text>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>
              <Text>E-posta</Text>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Text>SMS</Text>
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const contextMenu: NativeCases<"context-menu"> = {
  Actions: () => (
    <ContextMenu>
      <ContextMenuTrigger className={pressArea}>
        <Text className="text-on-surface-subtle">Siparişe basılı tutun</Text>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>Sipariş 1042</ContextMenuLabel>
        <ContextMenuItem>
          <Text className="flex-1">Ayrıntıları aç</Text>
          <ContextMenuShortcut>↵</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Text className="text-on-surface-negative">Siparişi iptal et</Text>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  Checkboxes: () => <ContextChecks />,
};

export const menubar: NativeCases<"menubar"> = {
  Menus: () => (
    <Menubar aria-label="Dosya menüsü">
      <MenubarMenu value="dosya">
        <MenubarTrigger>
          <Text>Dosya</Text>
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <Text className="flex-1">Yeni sipariş</Text>
            <MenubarShortcut>⌘N</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>
            <Text>Dışa aktar</Text>
          </MenubarItem>
          <MenubarSeparator />
          <MenubarItem variant="destructive">
            <Text className="text-on-surface-negative">Çıkış</Text>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu value="duzen">
        <MenubarTrigger>
          <Text>Düzen</Text>
        </MenubarTrigger>
        <MenubarContent>
          <MenubarItem>
            <Text>Geri al</Text>
          </MenubarItem>
          <MenubarItem>
            <Text>Yinele</Text>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
  Checkboxes: () => <MenubarChecks />,
};

export const command: NativeCases<"command"> = {
  Inline: () => (
    <Command className="border border-line">
      <CommandInput placeholder="Komut ara…" />
      <CommandList>
        <CommandEmpty>Sonuç yok.</CommandEmpty>
        <CommandGroup heading="Siparişler">
          <CommandItem value="Yeni sipariş">
            <Icon as={PackageIcon} />
            <Text className="flex-1">Yeni sipariş</Text>
            <CommandShortcut>⌘N</CommandShortcut>
          </CommandItem>
          <CommandItem value="Siparişleri dışa aktar">
            <Text>Siparişleri dışa aktar</Text>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Ayarlar">
          <CommandItem value="Şirket bilgileri">
            <Icon as={SettingsIcon} />
            <Text>Şirket bilgileri</Text>
          </CommandItem>
          <CommandItem value="Fatura (yakında)" disabled>
            <Text>Fatura (yakında)</Text>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  ),
  Dialog: () => <Palette />,
};
