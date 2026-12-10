import { Button, ChatComposer, ChatComposerButton, Icon, SidebarInset, SidebarProvider, SidebarTrigger, Text, useSidebar } from "@kit/ui-native";
import { AudioLinesIcon, EllipsisIcon, GhostIcon, MicIcon, PanelRightIcon, PlusIcon, ShareIcon } from "lucide-react-native";
import * as React from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import type { AssistantPage } from "../../shared/assistant-demo";
import { CONVERSATIONS } from "../../shared/chat-demo";
import { useDemoChat, type DemoChatOptions } from "../../shared/use-demo-chat";
import { AppSidebar } from "./app-sidebar";
import { Home } from "./home";
import { ArtifactsPage, ExplorePage, PluginsPage, ProjectsPage, RecentsPage, ScheduledPage } from "./pages";
import { SearchDialog } from "./search-dialog";
import { Thread } from "./thread";

export interface AssistantAppProps extends DemoChatOptions {
  greeting?: string;
  initialPage?: AssistantPage;
}

/** The main area's top bar; the sidebar toggle shows here while the sidebar is closed (always on phones). */
function TopBar({ children }: { children?: React.ReactNode }) {
  const { open, isMobile } = useSidebar();
  return (
    <View className="h-11 flex-row items-center gap-1 p-2 px-3">
      {!open || isMobile ? <SidebarTrigger aria-label="Kenar çubuğunu aç" /> : null}
      {children}
    </View>
  );
}

/** The same assistant app as the web AssistantApp (reference layout), from @kit/ui-native. */
export function AssistantApp({ greeting = "Günaydın, Şule", initialPage, ...options }: AssistantAppProps) {
  const chat = useDemoChat(options);
  const [page, setPage] = React.useState<AssistantPage>(initialPage ?? (options.history ? "chat" : "new"));
  const [conversation, setConversation] = React.useState<number | undefined>(options.history ? 0 : undefined);
  const [searchOpen, setSearchOpen] = React.useState(false);

  const newChat = () => {
    chat.reset();
    setConversation(undefined);
    setPage("new");
  };
  const openConversation = (index: number) => {
    chat.open(index);
    setConversation(index);
    setPage("chat");
  };
  const send = (text: string) => {
    chat.send(text);
    if (page === "new") setPage("chat");
  };

  const empty = page === "new";
  const composer = (
    <ChatComposer
      layout={empty ? "stacked" : "inline"}
      value={chat.draft}
      onValueChange={chat.setDraft}
      onSubmit={send}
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

  let main: React.ReactNode;
  if (page === "new") main = <Home greeting={greeting} composer={composer} onShowArtifacts={() => setPage("artifacts")} />;
  else if (page === "chat") main = <Thread chat={chat} composer={composer} />;
  else if (page === "projects") main = <ProjectsPage onNewChat={newChat} />;
  else if (page === "artifacts") main = <ArtifactsPage />;
  else if (page === "scheduled") main = <ScheduledPage onNewChat={newChat} />;
  else if (page === "recents") main = <RecentsPage onOpenConversation={openConversation} onNewChat={newChat} />;
  else if (page === "plugins") main = <PluginsPage />;
  else main = <ExplorePage />;

  const title = conversation === undefined ? "Yeni sohbet" : CONVERSATIONS[conversation];
  return (
    <SidebarProvider className="bg-surface-1">
      <AppSidebar
        page={page}
        conversation={conversation}
        onNavigate={setPage}
        onOpenConversation={openConversation}
        onNewChat={newChat}
        onSearch={() => setSearchOpen(true)}
      />
      <SidebarInset className="bg-surface-1">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
          <TopBar>
            {page === "chat" ? (
              <>
                <Button variant="ghost" size="sm" className="shrink px-2">
                  <Text numberOfLines={1}>{title}</Text>
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Sohbet seçenekleri">
                  <Icon as={EllipsisIcon} className="size-icon-lg" />
                </Button>
                <Button variant="ghost" size="sm" className="ml-auto px-2">
                  <Icon as={ShareIcon} className="size-icon-lg" />
                  <Text>Paylaş</Text>
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Yan panel">
                  <Icon as={PanelRightIcon} className="size-icon-lg" />
                </Button>
              </>
            ) : page === "new" ? (
              <Button variant="ghost" size="icon-sm" aria-label="Gizli sohbet" className="ml-auto">
                <Icon as={GhostIcon} className="size-icon-lg" />
              </Button>
            ) : null}
          </TopBar>
          {main}
        </KeyboardAvoidingView>
      </SidebarInset>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} onOpenConversation={openConversation} onNewChat={newChat} />
    </SidebarProvider>
  );
}
