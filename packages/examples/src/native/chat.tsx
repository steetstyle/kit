import { A2uiSurface, Markdown } from "@kit/a2ui/native";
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
  Icon,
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
  Text,
} from "@kit/ui-native";
import { CheckIcon, ChevronDownIcon, CopyIcon, MessageSquareIcon, PlusIcon, RefreshCwIcon, SparkleIcon, SquarePenIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react-native";
import * as React from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { CONVERSATIONS, MODELS, SUGGESTIONS } from "../shared/chat-demo";
import { useDemoChat, type DemoChatOptions } from "../shared/use-demo-chat";

function ModelPicker() {
  const [model, setModel] = React.useState(MODELS[1]);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1 rounded-sm px-2.5" aria-label={`Model: ${model.label}`}>
          <Text className="font-heading font-normal">{model.label}</Text>
          <Icon as={ChevronDownIcon} className="text-on-surface-subtle" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        {MODELS.map((m) => (
          <DropdownMenuItem key={m.id} onPress={() => setModel(m)} className="py-1.5">
            <View className="flex-1">
              <Text className="font-heading">{m.label}</Text>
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

/** The same Assistant-style chat as the web ChatScreen, with A2UI surfaces drawn by @kit/ui-native. */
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
          <Icon as={PlusIcon} />
        </ChatComposerButton>
      }
      trailing={<ModelPicker />}
    />
  );
  return (
    <SidebarProvider className="bg-surface-2">
      <Sidebar label="Sohbetler" className="bg-surface-3">
        <SidebarHeader>
          <Text className="px-2 py-1 font-heading text-heading-md">Kit</Text>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton onPress={chat.reset}>
                <Icon as={SquarePenIcon} />
                <Text>Yeni sohbet</Text>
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
                      <Icon as={MessageSquareIcon} />
                      <Text numberOfLines={1} className="flex-1">
                        {c}
                      </Text>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <View className="flex-row items-center gap-2 px-2 py-1">
            <Avatar alt="Şule Yılmaz" className="size-8">
              <AvatarFallback>
                <Text>ŞY</Text>
              </AvatarFallback>
            </Avatar>
            <View>
              <Text variant="label">Şule Yılmaz</Text>
              <Text variant="caption" className="text-on-surface-subtle">
                Pro plan
              </Text>
            </View>
          </View>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="bg-surface-2">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
          <View className="h-12 flex-row items-center gap-2 px-3">
            <SidebarTrigger />
            {!empty ? (
              <Text numberOfLines={1} className="flex-1 font-heading text-body-lg">
                {CONVERSATIONS[0]}
              </Text>
            ) : null}
          </View>
          {empty ? (
            <ChatEmpty icon={<Icon as={SparkleIcon} className="size-7 text-on-surface-brand" />} title={greeting} className="pb-24">
              {composer}
              <View className="flex-row flex-wrap items-center justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <Button key={s} variant="outline" size="sm" className="rounded-lg" onPress={() => chat.send(s)}>
                    <Text className="font-heading font-normal">{s}</Text>
                  </Button>
                ))}
              </View>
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
                    {t.from === "assistant" && t.text && !(chat.running && i === chat.turns.length - 1) ? (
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
                <ChatDisclaimer>Kit hata yapabilir. Önemli bilgileri kontrol edin.</ChatDisclaimer>
              </ChatFooter>
            </>
          )}
        </KeyboardAvoidingView>
      </SidebarInset>
    </SidebarProvider>
  );
}
