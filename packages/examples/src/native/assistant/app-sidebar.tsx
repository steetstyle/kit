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
  Icon,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuShortcut,
  SidebarTrigger,
  Text,
  cn,
  focusRing,
  useSidebar,
} from "@kit/ui-native";
import {
  ChevronDownIcon,
  ClockIcon,
  CompassIcon,
  FolderIcon,
  LayersIcon,
  PlugIcon,
  PlusIcon,
  SearchIcon,
  type LucideIcon,
} from "lucide-react-native";
import * as React from "react";
import { Pressable } from "react-native";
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
  conversation: number | undefined;
  onNavigate: (page: AssistantPage) => void;
  onOpenConversation: (index: number) => void;
  onNewChat: () => void;
  onSearch: () => void;
}

/** The same sidebar as the web example, from the native Sidebar parts (no resize rail on native). */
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
  const [recentsOpen, setRecentsOpen] = React.useState(true);
  return (
    <Sidebar label="Kenar çubuğu">
      <SidebarHeader className="h-11 flex-row items-center gap-1 px-3 py-0">
        <SidebarTrigger aria-label="Kenar çubuğunu daralt" />
        <Pressable role="button" onPress={onNewChat} className={cn("rounded-sm", focusRing)}>
          <Text className="font-heading text-heading-md">Kit</Text>
        </Pressable>
      </SidebarHeader>
      <SidebarContent className="gap-0">
        <SidebarGroup className="pt-1">
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <SidebarMenuItem>
                <SidebarMenuButton isActive={page === "new"} onPress={onNewChat}>
                  <Icon as={PlusIcon} />
                  <Text>Yeni sohbet</Text>
                  <SidebarMenuShortcut>⇧⌘O</SidebarMenuShortcut>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton onPress={onSearch}>
                  <Icon as={SearchIcon} />
                  <Text>Ara</Text>
                  <SidebarMenuShortcut>⌘K</SidebarMenuShortcut>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {NAV.map((n) => (
                <SidebarMenuItem key={n.page}>
                  <SidebarMenuButton isActive={page === n.page} onPress={() => onNavigate(n.page)}>
                    <Icon as={n.icon} />
                    <Text>{n.label}</Text>
                    {n.badge ? <SidebarMenuBadge>{n.badge}</SidebarMenuBadge> : null}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <Collapsible open={recentsOpen} onOpenChange={setRecentsOpen}>
          <SidebarGroup className="pt-4">
            <CollapsibleTrigger asChild>
              <Pressable role="button" className={cn("h-control-sm flex-row items-center gap-1 self-start rounded-sm px-2", focusRing)}>
                <Text className="text-caption text-on-surface-subtle">Son sohbetler</Text>
                <Icon
                  as={ChevronDownIcon}
                  className="size-icon-sm text-on-surface-subtle"
                  style={recentsOpen ? undefined : { transform: [{ rotate: "-90deg" }] }}
                />
              </Pressable>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenu className="gap-0.5">
                {CONVERSATIONS.map((c, i) => (
                  <SidebarMenuItem key={c}>
                    <SidebarMenuButton isActive={page === "chat" && conversation === i} onPress={() => onOpenConversation(i)}>
                      <Text numberOfLines={1} className="flex-1">
                        {c}
                      </Text>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={page === "recents"} onPress={() => onNavigate("recents")}>
                    <Text className="text-on-surface-subtle">Tümünü gör</Text>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>
      <SidebarFooter className="flex-row items-center border-t border-line">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1.5 px-1.5">
              <Avatar alt="Şule Yılmaz" className="size-5">
                <AvatarFallback className="bg-brand">
                  <Text className="text-caption text-on-brand">Ş</Text>
                </AvatarFallback>
              </Avatar>
              <Text>Şule</Text>
              <Text className="text-caption text-on-surface-subtle">· Pro</Text>
              <Icon as={ChevronDownIcon} className="size-icon-sm text-on-surface-subtle" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="min-w-56">
            <DropdownMenuLabel>sule@ornek.com.tr</DropdownMenuLabel>
            <DropdownMenuItem>
              <Text>Ayarlar</Text>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Text>Dil</Text>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Text>Yardım</Text>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Text>Planı yükselt</Text>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Text>Çıkış yap</Text>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
