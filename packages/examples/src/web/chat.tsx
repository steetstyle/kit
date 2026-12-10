import { A2uiSurface, Markdown } from "@kit/a2ui/web";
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
  Kbd,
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
} from "@kit/ui";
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
} from "lucide-react";
import * as React from "react";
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
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size={size} className={size === "sm" ? "gap-1 px-2.5 font-normal" : "gap-1 rounded-sm text-footnote font-normal"}>
          {model.label} <span className="text-on-surface-subtle">Orta</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} onSelect={() => setModel(m)}>
            <div className="flex flex-1 flex-col">
              <span>{m.label}</span>
              <span className="text-caption text-on-surface-subtle">{m.description}</span>
            </div>
            {m.id === model.id ? <CheckIcon className="text-on-surface-brand" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface ChatScreenProps extends DemoChatOptions {
  /** Greeting on the new-chat screen. */
  greeting?: string;
}

/**
 * A chat laid out like the reference app (December 2026; measurements in apps/storybook/src/stories/patterns/assistant-reference.json):
 * a 288px sidebar, a 768px conversation column, the composer at the bottom, and agent replies that carry
 * A2UI surfaces (cards, forms, buttons) drawn with Kit components. Use it with the "reading" theme and compact density.
 */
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
            <PlusIcon />
          </ChatComposerButton>
        ) : undefined
      }
      trailing={
        empty ? (
          <>
            <ChatComposerButton aria-label="Dikte et">
              <MicIcon />
            </ChatComposerButton>
            <ChatComposerButton aria-label="Sesli mod">
              <AudioLinesIcon />
            </ChatComposerButton>
          </>
        ) : undefined
      }
    />
  );
  return (
    <SidebarProvider className="bg-surface-1">
      <Sidebar label="Sohbetler" collapsible="offcanvas" className="w-72 border-r border-line">
        <SidebarHeader className="h-11 flex-row items-center gap-2 py-0">
          <SidebarTrigger className="[&_svg:not([class*='size-'])]:size-icon-lg" />
          <span className="font-heading text-heading-md font-medium text-on-surface">Kit</span>
        </SidebarHeader>
        <SidebarContent className="gap-0">
          <SidebarGroup className="pt-1.25">
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                <SidebarMenuItem>
                  <SidebarMenuButton isActive={empty} onClick={chat.reset} className="pr-1 data-[active=true]:font-normal [&>svg]:size-icon-lg">
                    <PlusIcon />
                    <span className="grow">Yeni</span>
                    <Kbd className="bg-transparent font-sans">⇧⌘O</Kbd>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton className="pr-1 [&>svg]:size-icon-lg">
                    <SearchIcon />
                    <span className="grow">Ara</span>
                    <Kbd className="bg-transparent font-sans">⌘K</Kbd>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {NAV.map((n) => (
                  <SidebarMenuItem key={n.label}>
                    <SidebarMenuButton className="[&>svg]:size-icon-lg">
                      <n.icon />
                      <span>{n.label}</span>
                      {n.badge ? <span className="rounded-full bg-surface-3 px-1.5 text-caption text-on-surface-subtle">{n.badge}</span> : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarGroup className="pt-4">
            <p className="flex h-control-sm items-center gap-1 px-2.5 text-caption font-medium text-on-surface-subtle">
              Son sohbetler
              <ChevronDownIcon className="size-icon-sm" />
            </p>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {CONVERSATIONS.map((c, i) => (
                  <SidebarMenuItem key={c}>
                    <SidebarMenuButton isActive={!empty && i === 0} className="px-2.5 data-[active=true]:font-normal">
                      <span>{c}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                <SidebarMenuItem>
                  <SidebarMenuButton className="px-2.5 text-on-surface-subtle">
                    <span>Tümünü gör</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="flex-row items-center border-t border-line">
          <Button variant="ghost" size="sm" className="gap-1 px-2 font-normal">
            <Avatar className="mr-1 size-5">
              <AvatarFallback className="text-caption">Ş</AvatarFallback>
            </Avatar>
            Şule
            <span className="text-caption text-on-surface-subtle">· Pro</span>
            <ChevronDownIcon className="size-icon-sm text-on-surface-subtle" />
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="h-svh bg-surface-1">
        <header className="flex h-11 shrink-0 items-center gap-1 p-2">
          {empty ? (
            <Button variant="ghost" size="icon-sm" aria-label="Gizli sohbet" className="ml-auto">
              <GhostIcon className="size-icon-lg" />
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="truncate px-2.25 font-normal">
                {CONVERSATIONS[0]}
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Sohbet seçenekleri">
                <EllipsisIcon className="size-icon-lg" />
              </Button>
              <Button variant="ghost" size="sm" className="ml-auto px-2.25 font-normal">
                <ShareIcon className="size-icon-lg" />
                Paylaş
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Yan panel">
                <PanelRightIcon className="size-icon-lg" />
              </Button>
            </>
          )}
        </header>
        {empty ? (
          <ChatEmpty icon={<SparkleIcon className="fill-current" />} title={greeting} className="pb-24">
            {composer}
            <ChatComposerBar>
              <Button variant="ghost" size="sm" className="gap-1 px-2.5 font-normal">
                Proje
                <ChevronDownIcon />
              </Button>
              <div className="ml-auto flex items-center">
                <ModelPicker size="sm" />
                <Button variant="ghost" size="sm" className="px-2.5 font-normal">
                  Otomatik
                </Button>
              </div>
            </ChatComposerBar>
          </ChatEmpty>
        ) : (
          <ChatThread aria-label="Sohbet">
            {chat.turns.map((t, i) => (
              <ChatMessage key={t.id} from={t.from}>
                {t.from === "user" ? (
                  <ChatMessageContent>{t.text}</ChatMessageContent>
                ) : (
                  <ChatMessageContent className="flex flex-col gap-3">
                    {t.text ? <Markdown text={t.text} /> : <ChatTyping label="Yanıt yazılıyor" />}
                    {t.surfaceId ? <A2uiSurface processor={chat.processor} surfaceId={t.surfaceId} className="max-w-md font-sans" /> : null}
                  </ChatMessageContent>
                )}
                {t.from === "user" ? (
                  <ChatMessageActions>
                    <span className="mr-1.5 text-caption text-on-surface-subtle">Şimdi</span>
                    <ChatMessageAction label="Kopyala" onClick={() => navigator.clipboard?.writeText(t.text)}>
                      <CopyIcon />
                    </ChatMessageAction>
                    <ChatMessageAction label="Düzenle">
                      <PencilIcon />
                    </ChatMessageAction>
                  </ChatMessageActions>
                ) : t.text && !(chat.running && i === chat.turns.length - 1) ? (
                  <ChatMessageActions>
                    <ChatMessageAction label="Kopyala" onClick={() => navigator.clipboard?.writeText(t.text)}>
                      <CopyIcon />
                    </ChatMessageAction>
                    <ChatMessageAction label="İyi yanıt">
                      <ThumbsUpIcon />
                    </ChatMessageAction>
                    <ChatMessageAction label="Kötü yanıt">
                      <ThumbsDownIcon />
                    </ChatMessageAction>
                    <ChatMessageAction label="Yeniden dene">
                      <RefreshCwIcon />
                    </ChatMessageAction>
                  </ChatMessageActions>
                ) : null}
              </ChatMessage>
            ))}
            <ChatFooter>
              {composer}
              <ChatComposerBar className="gap-0.5">
                <ChatMessageAction label="Dosya ekle" className="text-on-surface">
                  <PlusIcon />
                </ChatMessageAction>
                <ChatMessageAction label="Dikte et" className="text-on-surface">
                  <MicIcon />
                </ChatMessageAction>
                <ChatDisclaimer className="grow">Kit yapay zekâdır ve hata yapabilir.</ChatDisclaimer>
                <ModelPicker size="xs" />
                <Button variant="ghost" size="xs" className="text-footnote font-normal">
                  Otomatik
                </Button>
              </ChatComposerBar>
            </ChatFooter>
          </ChatThread>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
