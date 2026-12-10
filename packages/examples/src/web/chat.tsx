import { A2uiSurface, Markdown } from "@kit/a2ui/web";
import {
  Avatar,
  AvatarFallback,
  Button,
  ChatComposer,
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
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@kit/ui";
import { CheckIcon, ChevronDownIcon, CopyIcon, MessageSquareIcon, PlusIcon, RefreshCwIcon, SparkleIcon, SquarePenIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import * as React from "react";
import { CONVERSATIONS, MODELS, SUGGESTIONS } from "../shared/chat-demo";
import { useDemoChat, type DemoChatOptions } from "../shared/use-demo-chat";

function ModelPicker() {
  const [model, setModel] = React.useState(MODELS[1]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="gap-1 rounded-sm px-2.5 font-heading font-normal" aria-label={`Model: ${model.label}`}>
          {model.label}
          <ChevronDownIcon className="text-on-surface-subtle" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} onSelect={() => setModel(m)} className="py-1.5">
            <div className="flex flex-1 flex-col">
              <span className="font-heading">{m.label}</span>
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
 * A Assistant-style chat: conversation list on the left, a 48rem reading column, the prompt box at the bottom,
 * and agent replies that carry A2UI surfaces (cards, forms, buttons) drawn with Kit components.
 */
export function ChatScreen({ greeting = "Günaydın, Şule", ...options }: ChatScreenProps) {
  const chat = useDemoChat(options);
  const empty = chat.turns.length === 0;
  const composer = (
    <ChatComposer
      value={chat.draft}
      onValueChange={chat.setDraft}
      onSubmit={chat.send}
      running={chat.running}
      onStop={chat.stop}
      placeholder="Size nasıl yardımcı olabilirim?"
      sendLabel="Mesajı gönder"
      stopLabel="Durdur"
      leading={
        <ChatComposerButton aria-label="Dosya ekle">
          <PlusIcon />
        </ChatComposerButton>
      }
      trailing={<ModelPicker />}
    />
  );
  return (
    <SidebarProvider className="bg-surface-2">
      <Sidebar label="Sohbetler" collapsible="offcanvas" className="bg-surface-3">
        <SidebarHeader>
          <p className="px-2 py-1 font-heading text-heading-md text-on-surface">Kit</p>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onClick={chat.reset}>
                <SquarePenIcon />
                <span>Yeni sohbet</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Son sohbetler</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {CONVERSATIONS.map((c, i) => (
                  <SidebarMenuItem key={c}>
                    <SidebarMenuButton isActive={!empty && i === 0}>
                      <MessageSquareIcon />
                      <span>{c}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center gap-2 px-2 py-1">
            <Avatar className="size-8">
              <AvatarFallback>ŞY</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-label text-on-surface">Şule Yılmaz</span>
              <span className="text-caption text-on-surface-subtle">Pro plan</span>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="h-svh bg-surface-2">
        <header className="flex h-12 shrink-0 items-center gap-2 px-3">
          <SidebarTrigger />
          {!empty ? <h1 className="truncate font-heading text-body-lg text-on-surface">{CONVERSATIONS[0]}</h1> : null}
        </header>
        {empty ? (
          <ChatEmpty icon={<SparkleIcon className="fill-current" />} title={greeting} className="pb-24">
            {composer}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <Button key={s} variant="outline" size="sm" className="rounded-lg font-heading font-normal" onClick={() => chat.send(s)}>
                  {s}
                </Button>
              ))}
            </div>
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
                    {t.surfaceId ? <A2uiSurface processor={chat.processor} surfaceId={t.surfaceId} className="max-w-md" /> : null}
                  </ChatMessageContent>
                )}
                {t.from === "assistant" && t.text && !(chat.running && i === chat.turns.length - 1) ? (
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
              <ChatDisclaimer>Kit hata yapabilir. Önemli bilgileri kontrol edin.</ChatDisclaimer>
            </ChatFooter>
          </ChatThread>
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
