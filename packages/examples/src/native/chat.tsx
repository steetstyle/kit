import { A2uiSurface, Markdown } from "@kit/a2ui/native";
import {
  Avatar,
  AvatarFallback,
  Button,
  ChatComposer,
  ChatComposerBar,
  ChatComposerButton,
  ChatDisclaimer,
  ChatEmpty,
  ChatFooter,
  ChatMessage,
  ChatMessageAction,
  ChatMessageActions,
  ChatMessageContent,
  ChatThread,
  ChatTyping,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Icon,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  Text,
} from "@kit/ui-native";
import {
  AudioLinesIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  CompassIcon,
  CopyIcon,
  EllipsisIcon,
  FolderIcon,
  GhostIcon,
  LayersIcon,
  MicIcon,
  PanelRightIcon,
  PencilIcon,
  PlugIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  ShareIcon,
  SparkleIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "lucide-react-native";
import * as React from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { CONVERSATIONS, MODELS } from "../shared/chat-demo";
import { useDemoChat, type DemoChatOptions } from "../shared/use-demo-chat";

const NAV = [
  { label: "Projeler", icon: FolderIcon },
  { label: "Çıktılar", icon: LayersIcon },
  { label: "Zamanlanmış", icon: ClockIcon },
  { label: "Keşfet", icon: CompassIcon, badge: "Beta" },
  { label: "Eklentiler", icon: PlugIcon },
];

/** The model picker under the composer: "Derin 5.5 Orta". `size="xs"` in a thread, `sm` on the new-chat screen. */
function ModelPicker({ size }: { size: "xs" | "sm" }) {
  const [model, setModel] = React.useState(MODELS[0]);
  const text = size === "sm" ? "font-normal" : "text-footnote font-normal";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size={size} className={size === "sm" ? "gap-1 px-2.5" : "gap-1 rounded-sm"}>
          <Text className={text}>{model.label}</Text>
          <Text className={`${text} text-on-surface-subtle`}>Orta</Text>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} onPress={() => setModel(m)}>
            <View className="flex-1">
              <Text>{m.label}</Text>
              <Text variant="caption" className="text-on-surface-subtle">
                {m.description}
              </Text>
            </View>
            {m.id === model.id ? <Icon as={CheckIcon} className="text-on-surface-brand" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface ChatScreenProps extends DemoChatOptions {
  greeting?: string;
}

/** The same reference-style chat as the web ChatScreen, with A2UI surfaces drawn by @kit/ui-native. */
export function ChatScreen({ greeting = "Günaydın, Şule", ...options }: ChatScreenProps) {
  const chat = useDemoChat(options);
  const empty = chat.turns.length === 0;
  const composer = (
    <ChatComposer
      layout={empty ? "stacked" : "inline"}
      value={chat.draft}
      onValueChange={chat.setDraft}
      onSubmit={chat.send}
      running={chat.running}
      onStop={chat.stop}
      placeholder={empty ? "Size nasıl yardımcı olabilirim?" : "Yanıtla"}
      sendLabel="Mesajı gönder"
      stopLabel="Durdur"
      leading={
        empty ? (
          <ChatComposerButton aria-label="Dosya ekle">
            <Icon as={PlusIcon} />
          </ChatComposerButton>
        ) : undefined
      }
      trailing={
        empty ? (
          <>
            <ChatComposerButton aria-label="Dikte et">
              <Icon as={MicIcon} />
            </ChatComposerButton>
            <ChatComposerButton aria-label="Sesli mod">
              <Icon as={AudioLinesIcon} />
            </ChatComposerButton>
          </>
        ) : undefined
      }
    />
  );
  return (
    <SidebarProvider className="bg-surface-1">
      <Sidebar label="Sohbetler" className="w-72">
        <SidebarHeader className="h-11 flex-row items-center gap-2 py-0">
          <SidebarTrigger />
          <Text className="font-heading text-heading-md font-medium">Kit</Text>
        </SidebarHeader>
        <SidebarContent className="gap-0">
          <SidebarGroup className="pt-1.5">
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={empty} onPress={chat.reset} className="pr-1">
                    <Icon as={PlusIcon} className="size-icon-lg text-on-surface" />
                    <Text className="flex-1 font-normal">Yeni</Text>
                    <Text className="px-1 text-caption text-on-surface-subtle">⇧⌘O</Text>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton className="pr-1">
                    <Icon as={SearchIcon} className="size-icon-lg text-on-surface" />
                    <Text className="flex-1">Ara</Text>
                    <Text className="px-1 text-caption text-on-surface-subtle">⌘K</Text>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {NAV.map((n) => (
                  <SidebarMenuItem key={n.label}>
                    <SidebarMenuButton>
                      <Icon as={n.icon} className="size-icon-lg text-on-surface" />
                      <Text>{n.label}</Text>
                      {n.badge ? (
                        <View className="rounded-full bg-surface-3 px-1.5">
                          <Text className="text-caption text-on-surface-subtle">{n.badge}</Text>
                        </View>
                      ) : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup className="pt-4">
            <View className="h-control-sm flex-row items-center gap-1 px-2.5">
              <Text className="text-caption font-medium text-on-surface-subtle">Son sohbetler</Text>
              <Icon as={ChevronDownIcon} className="size-icon-sm text-on-surface-subtle" />
            </View>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {CONVERSATIONS.map((c, i) => (
                  <SidebarMenuItem key={c}>
                    <SidebarMenuButton isActive={!empty && i === 0} className="px-2.5">
                      <Text numberOfLines={1} className="flex-1 font-normal">
                        {c}
                      </Text>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton className="px-2.5">
                    <Text className="text-on-surface-subtle">Tümünü gör</Text>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="flex-row items-center border-t border-line">
          <Button variant="ghost" size="sm" className="gap-1 px-2">
            <Avatar alt="Şule Yılmaz" className="mr-1 size-5">
              <AvatarFallback>
                <Text className="text-caption">Ş</Text>
              </AvatarFallback>
            </Avatar>
            <Text className="font-normal">Şule</Text>
            <Text className="text-caption text-on-surface-subtle">· Pro</Text>
            <Icon as={ChevronDownIcon} className="size-icon-sm text-on-surface-subtle" />
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="bg-surface-1">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
          <View className="h-11 flex-row items-center gap-1 p-2">
            {empty ? (
              <Button variant="ghost" size="icon-sm" aria-label="Gizli sohbet" className="ml-auto">
                <Icon as={GhostIcon} className="size-icon-lg text-on-surface" />
              </Button>
            ) : (
              <>
                <SidebarTrigger />
                <Button variant="ghost" size="sm" className="shrink px-2">
                  <Text numberOfLines={1} className="font-normal">
                    {CONVERSATIONS[0]}
                  </Text>
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Sohbet seçenekleri">
                  <Icon as={EllipsisIcon} className="size-icon-lg text-on-surface" />
                </Button>
                <Button variant="ghost" size="sm" className="ml-auto px-2">
                  <Icon as={ShareIcon} className="size-icon-lg text-on-surface" />
                  <Text className="font-normal">Paylaş</Text>
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Yan panel">
                  <Icon as={PanelRightIcon} className="size-icon-lg text-on-surface" />
                </Button>
              </>
            )}
          </View>
          {empty ? (
            <ChatEmpty icon={<Icon as={SparkleIcon} className="size-8 fill-current text-on-surface-mark" />} title={greeting} className="pb-24">
              {composer}
              <ChatComposerBar>
                <Button variant="ghost" size="sm" className="gap-1 px-2.5">
                  <Text className="font-normal">Proje</Text>
                  <Icon as={ChevronDownIcon} className="text-on-surface" />
                </Button>
                <View className="ml-auto flex-row items-center">
                  <ModelPicker size="sm" />
                  <Button variant="ghost" size="sm" className="px-2.5">
                    <Text className="font-normal">Otomatik</Text>
                  </Button>
                </View>
              </ChatComposerBar>
            </ChatEmpty>
          ) : (
            <>
              <ChatThread aria-label="Sohbet">
                {chat.turns.map((t, i) => (
                  <ChatMessage key={t.id} from={t.from}>
                    {t.from === "user" ? (
                      <ChatMessageContent>
                        <Text>{t.text}</Text>
                      </ChatMessageContent>
                    ) : (
                      <ChatMessageContent className="gap-3">
                        {t.text ? <Markdown text={t.text} /> : <ChatTyping label="Yanıt yazılıyor" />}
                        {t.surfaceId ? <A2uiSurface processor={chat.processor} surfaceId={t.surfaceId} className="max-w-md" /> : null}
                      </ChatMessageContent>
                    )}
                    {t.from === "user" ? (
                      <ChatMessageActions>
                        <Text className="mr-1.5 text-caption text-on-surface-subtle">Şimdi</Text>
                        <ChatMessageAction label="Kopyala">
                          <Icon as={CopyIcon} />
                        </ChatMessageAction>
                        <ChatMessageAction label="Düzenle">
                          <Icon as={PencilIcon} />
                        </ChatMessageAction>
                      </ChatMessageActions>
                    ) : t.text && !(chat.running && i === chat.turns.length - 1) ? (
                      <ChatMessageActions>
                        <ChatMessageAction label="Kopyala">
                          <Icon as={CopyIcon} />
                        </ChatMessageAction>
                        <ChatMessageAction label="İyi yanıt">
                          <Icon as={ThumbsUpIcon} />
                        </ChatMessageAction>
                        <ChatMessageAction label="Kötü yanıt">
                          <Icon as={ThumbsDownIcon} />
                        </ChatMessageAction>
                        <ChatMessageAction label="Yeniden dene">
                          <Icon as={RefreshCwIcon} />
                        </ChatMessageAction>
                      </ChatMessageActions>
                    ) : null}
                  </ChatMessage>
                ))}
              </ChatThread>
              <ChatFooter>
                {composer}
                <ChatComposerBar className="gap-0.5">
                  <ChatMessageAction label="Dosya ekle">
                    <Icon as={PlusIcon} className="text-on-surface" />
                  </ChatMessageAction>
                  <ChatMessageAction label="Dikte et">
                    <Icon as={MicIcon} className="text-on-surface" />
                  </ChatMessageAction>
                  <ChatDisclaimer className="flex-1">Kit yapay zekâdır ve hata yapabilir.</ChatDisclaimer>
                  <ModelPicker size="xs" />
                  <Button variant="ghost" size="xs">
                    <Text className="text-footnote font-normal">Otomatik</Text>
                  </Button>
                </ChatComposerBar>
              </ChatFooter>
            </>
          )}
        </KeyboardAvoidingView>
      </SidebarInset>
    </SidebarProvider>
  );
}
