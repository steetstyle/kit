import { Button, cn, ChatComposer, ChatComposerButton, SidebarInset, SidebarProvider, SidebarTrigger, useSidebar } from "@kit/ui";
import { AudioLinesIcon, EllipsisIcon, GhostIcon, MicIcon, PanelRightIcon, PlusIcon, ShareIcon } from "lucide-react";
import * as React from "react";
import type { AssistantPage } from "../../shared/assistant-demo";
import { CONVERSATIONS } from "../../shared/chat-demo";
import { useDemoChat, type DemoChatOptions } from "../../shared/use-demo-chat";
import { AppSidebar } from "./app-sidebar";
import { Home } from "./home";
import { ArtifactsPage, ExplorePage, PluginsPage, ProjectsPage, RecentsPage, ScheduledPage } from "./pages";
import { SearchDialog } from "./search-dialog";
import { Thread } from "./thread";

export interface AssistantAppProps extends DemoChatOptions {
  /** Greeting on the new-chat screen. */
  greeting?: string;
  /** The page to start on; `history` starts on the first conversation. */
  initialPage?: AssistantPage;
}

/** The top bar of the main area. The sidebar toggle shows here while the sidebar is closed (or a sheet on phones). */
function TopBar({ children, floating }: { children?: React.ReactNode; floating?: boolean }) {
  const { open, isMobile } = useSidebar();
  const toggle = !open || isMobile;
  // List pages have no top bar of their own: it floats over the page and only holds the toggle.
  if (floating && !toggle) return null;
  return (
    <header
      className={cn(
        "top-0 z-10 flex h-11 shrink-0 items-center gap-1 p-2 [&_svg:not([class*='size-'])]:size-icon-lg",
        floating ? "absolute left-0 px-3" : "sticky bg-surface-1",
      )}
    >
      {toggle ? <SidebarTrigger aria-label="Kenar çubuğunu aç" /> : null}
      {children}
    </header>
  );
}

/**
 * An assistant app laid out like the reference app (December 2026; measurements in apps/storybook/src/stories/screens/assistant-reference.json):
 * resizable sidebar with the main links and recent chats, the new-chat screen, conversations with A2UI cards, and the
 * Projeler, Çıktılar, Zamanlanmış, Son sohbetler and Eklentiler pages. Use it with the "reading" theme and compact density.
 */
export function AssistantApp({ greeting = "Günaydın, Şule", initialPage, ...options }: AssistantAppProps) {
  const chat = useDemoChat(options);
  const [page, setPage] = React.useState<AssistantPage>(initialPage ?? (options.history ? "chat" : "new"));
  const [conversation, setConversation] = React.useState<number | undefined>(options.history ? 0 : undefined);
  const [searchOpen, setSearchOpen] = React.useState(false);

  const newChat = React.useCallback(() => {
    chat.reset();
    setConversation(undefined);
    setPage("new");
  }, [chat.reset]);
  const openConversation = (index: number) => {
    chat.open(index);
    setConversation(index);
    setPage("chat");
  };
  const send = (text: string) => {
    chat.send(text);
    if (page === "new") setPage("chat");
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLocaleLowerCase("en-US");
      if (key === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (key === "o" && e.shiftKey) {
        e.preventDefault();
        newChat();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [newChat]);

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
      <SidebarInset className="h-svh overflow-y-auto bg-surface-1">
        <TopBar floating={page !== "chat" && page !== "new"}>
          {page === "chat" ? (
            <>
              <Button variant="ghost" size="sm" className="min-w-0 px-2">
                <span className="truncate">{title}</span>
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Sohbet seçenekleri">
                <EllipsisIcon />
              </Button>
              <Button variant="ghost" size="sm" className="ml-auto px-2">
                <ShareIcon />
                Paylaş
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Yan panel">
                <PanelRightIcon />
              </Button>
            </>
          ) : page === "new" ? (
            <Button variant="ghost" size="icon-sm" aria-label="Gizli sohbet" className="ml-auto">
              <GhostIcon />
            </Button>
          ) : null}
        </TopBar>
        {main}
      </SidebarInset>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} onOpenConversation={openConversation} onNewChat={newChat} />
    </SidebarProvider>
  );
}
