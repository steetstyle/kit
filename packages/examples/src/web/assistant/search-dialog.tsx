import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandShortcut } from "@kit/ui";
import { MessageSquareIcon, PlusIcon } from "lucide-react";
import { CONVERSATIONS } from "../../shared/chat-demo";

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenConversation: (index: number) => void;
  onNewChat: () => void;
}

/** "Ara" (⌘K): search the conversations or start a new one. */
export function SearchDialog({ open, onOpenChange, onOpenConversation, onNewChat }: SearchDialogProps) {
  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Sohbetlerde ara" description="Bir sohbet açın ya da yenisini başlatın">
      <CommandInput placeholder="Sohbetlerde ara…" />
      <CommandList>
        <CommandEmpty>Sonuç yok.</CommandEmpty>
        <CommandGroup heading="İşlemler">
          <CommandItem onSelect={() => run(onNewChat)}>
            <PlusIcon />
            Yeni sohbet
            <CommandShortcut>⇧⌘O</CommandShortcut>
          </CommandItem>
        </CommandGroup>
        <CommandGroup heading="Son sohbetler">
          {CONVERSATIONS.map((c, i) => (
            <CommandItem key={c} onSelect={() => run(() => onOpenConversation(i))}>
              <MessageSquareIcon />
              {c}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
