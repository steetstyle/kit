import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut, Icon, Text } from "@kit/ui-native";
import { MessageSquareIcon, PlusIcon } from "lucide-react-native";
import { CONVERSATIONS } from "../../shared/chat-demo";

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenConversation: (index: number) => void;
  onNewChat: () => void;
}

/** "Ara": search the conversations or start a new one. */
export function SearchDialog({ open, onOpenChange, onOpenConversation, onNewChat }: SearchDialogProps) {
  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Sohbetlerde ara" description="Bir sohbet açın ya da yenisini başlatın">
      <CommandInput placeholder="Sohbetlerde ara…" />
      <CommandList>
        <CommandEmpty>
          <Text>Sonuç yok.</Text>
        </CommandEmpty>
        <CommandGroup heading="İşlemler">
          <CommandItem value="Yeni sohbet" onSelect={() => run(onNewChat)}>
            <Icon as={PlusIcon} />
            <Text className="flex-1">Yeni sohbet</Text>
            <CommandShortcut>⇧⌘O</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Son sohbetler">
          {CONVERSATIONS.map((c, i) => (
            <CommandItem key={c} value={c} onSelect={() => run(() => onOpenConversation(i))}>
              <Icon as={MessageSquareIcon} />
              <Text className="flex-1">{c}</Text>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
