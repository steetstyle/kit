import {
  Avatar,
  AvatarFallback,
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuShortcut,
  SidebarRail,
  SidebarTrigger,
  cn,
  focusRing,
  useSidebar,
} from "@kit/ui";
import { ChevronDownIcon, ClockIcon, CompassIcon, FolderIcon, LayersIcon, PlugIcon, PlusIcon, SearchIcon, type LucideIcon } from "lucide-react";
import type { AssistantPage } from "../../shared/assistant-demo";
import { CONVERSATIONS } from "../../shared/chat-demo";

const NAV: {
  page: AssistantPage;
  label: string;
  icon: LucideIcon;
  badge?: string;
}[] = [
  { page: "projects", label: "Projeler", icon: FolderIcon },
  { page: "artifacts", label: "Çıktılar", icon: LayersIcon },
  { page: "scheduled", label: "Zamanlanmış", icon: ClockIcon },
  { page: "explore", label: "Keşfet", icon: CompassIcon, badge: "Beta" },
  { page: "plugins", label: "Eklentiler", icon: PlugIcon },
];

export interface AppSidebarProps {
  page: AssistantPage;
  /** The open conversation, when page is "chat". */
  conversation: number | undefined;
  onNavigate: (page: AssistantPage) => void;
  onOpenConversation: (index: number) => void;
  onNewChat: () => void;
  onSearch: () => void;
}

/** The assistant's sidebar, built only from Sidebar parts: header, main links, collapsible recents, account menu, resize rail. */
export function AppSidebar({ page, conversation, ...actions }: AppSidebarProps) {
  // On phones the sidebar is a drawer: close it once a link was picked.
  const { isMobile, setOpenMobile } = useSidebar();
  const close =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A) => {
      fn(...args);
      if (isMobile) setOpenMobile(false);
    };
  const onNavigate = close(actions.onNavigate);
  const onOpenConversation = close(actions.onOpenConversation);
  const onNewChat = close(actions.onNewChat);
  const onSearch = close(actions.onSearch);
  return (
    <Sidebar label="Kenar çubuğu">
      <SidebarHeader className="h-11 flex-row items-center gap-1 px-3 py-0">
        <SidebarTrigger aria-label="Kenar çubuğunu daralt" />
        <button type="button" onClick={onNewChat} className={cn("rounded-sm font-heading text-heading-md text-on-surface", focusRing)}>
          Kit
        </button>
      </SidebarHeader>
      <SidebarContent className="gap-0">
        <SidebarGroup className="pt-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <SidebarMenuItem>
                <SidebarMenuButton isActive={page === "new"} onClick={onNewChat}>
                  <PlusIcon />
                  <span>Yeni sohbet</span>
                  <SidebarMenuShortcut>⇧⌘O</SidebarMenuShortcut>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={onSearch} aria-haspopup="dialog">
                  <SearchIcon />
                  <span>Ara</span>
                  <SidebarMenuShortcut>⌘K</SidebarMenuShortcut>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.page}>
                  <SidebarMenuButton isActive={page === n.page} onClick={() => onNavigate(n.page)}>
                    <n.icon />
                    <span>{n.label}</span>
                    {n.badge ? <SidebarMenuBadge>{n.badge}</SidebarMenuBadge> : null}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <Collapsible defaultOpen asChild>
          <SidebarGroup className="pt-4">
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger className="group/label w-fit gap-1 text-on-surface-subtle">
                Son sohbetler
                <ChevronDownIcon className="size-icon-sm transition-transform group-data-[state=closed]/label:-rotate-90" />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu className="gap-0.5">
                  {CONVERSATIONS.map((c, i) => (
                    <SidebarMenuItem key={c}>
                      <SidebarMenuButton isActive={page === "chat" && conversation === i} onClick={() => onOpenConversation(i)}>
                        <span>{c}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive={page === "recents"} onClick={() => onNavigate("recents")} className="text-on-surface-subtle">
                      <span>Tümünü gör</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>
      <SidebarFooter className="flex-row items-center border-t border-line">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 px-1.5">
              <Avatar className="size-5">
                <AvatarFallback className="bg-brand text-caption text-on-brand">Ş</AvatarFallback>
              </Avatar>
              Şule
              <span className="text-caption text-on-surface-subtle">· Pro</span>
              <ChevronDownIcon className="size-icon-sm text-on-surface-subtle" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="min-w-56">
            <DropdownMenuLabel className="text-on-surface-subtle">sule@ornek.com.tr</DropdownMenuLabel>
            <DropdownMenuItem>Ayarlar</DropdownMenuItem>
            <DropdownMenuItem>Dil</DropdownMenuItem>
            <DropdownMenuItem>Yardım</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Planı yükselt</DropdownMenuItem>
            <DropdownMenuItem>Çıkış yap</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
      <SidebarRail label="Kenar çubuğunu boyutlandır" />
    </Sidebar>
  );
}
