import { SearchIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./dialog";
import { Icon } from "./icon";
import { useInputTextStyle } from "../lib/input-text";
import { Text, TextClassContext } from "./text";

interface CommandContextValue {
  search: string;
  setSearch: (s: string) => void;
  filter: (value: string, search: string) => boolean;
  report: (id: string, visible: boolean) => void;
}

const CommandContext = React.createContext<CommandContextValue | null>(null);
const GroupContext = React.createContext<string | undefined>(undefined);

function useCommand() {
  const ctx = React.useContext(CommandContext);
  if (!ctx) throw new Error("Command parts must be used inside <Command>.");
  return ctx;
}

const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
const defaultFilter = (value: string, search: string) => fold(value).includes(fold(search));

export interface CommandProps extends React.ComponentProps<typeof View> {
  /** Replace the default match (accent- and case-insensitive "contains"). */
  filter?: (value: string, search: string) => boolean;
}

/** Search box + list of actions. Items hide while they do not match what is typed. */
export function Command({ className, filter = defaultFilter, ...props }: CommandProps) {
  const [search, setSearch] = React.useState("");
  const visible = React.useRef(new Map<string, boolean>());
  const [, force] = React.useReducer((n: number) => n + 1, 0);
  const mounted = React.useRef(false);
  // Items report from their effects, which run before this component has mounted; re-render once it has.
  React.useEffect(() => {
    mounted.current = true;
    force();
  }, []);
  const report = React.useCallback((id: string, v: boolean) => {
    if (visible.current.get(id) === v) return;
    visible.current.set(id, v);
    if (mounted.current) force();
  }, []);
  const ctx = React.useMemo(() => ({ search, setSearch, filter, report }), [search, filter, report]);
  const anyVisible = [...visible.current.values()].some(Boolean);
  return (
    <CommandContext.Provider value={ctx}>
      <EmptyState.Provider value={anyVisible}>
        <View className={cn("w-full overflow-hidden rounded-md bg-surface-popover", className)} {...props} />
      </EmptyState.Provider>
    </CommandContext.Provider>
  );
}

const EmptyState = React.createContext(true);

/** Command palette in a dialog. */
export function CommandDialog({
  title = "Command palette",
  description = "Search for a command to run",
  children,
  ...props
}: React.ComponentProps<typeof Dialog> & { title?: string; description?: string }) {
  return (
    <Dialog {...props}>
      <DialogContent hideClose className="overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Command>{children}</Command>
      </DialogContent>
    </Dialog>
  );
}

export function CommandInput({ className, style, value, onChangeText, ...props }: React.ComponentProps<typeof TextInput>) {
  const { search, setSearch } = useCommand();
  const textStyle = useInputTextStyle();
  // Controlled (value + onChangeText), like the web CommandInput's value + onValueChange: the list follows the value,
  // also when the app sets it (a palette opened with a search already typed).
  React.useEffect(() => {
    if (value !== undefined) setSearch(value);
  }, [value, setSearch]);
  return (
    <View className="h-control-lg flex-row items-center gap-2 border-b border-line px-inset-control">
      <Icon as={SearchIcon} className="text-on-surface-subtlest" />
      <TextInput
        value={value ?? search}
        onChangeText={(text) => {
          setSearch(text);
          onChangeText?.(text);
        }}
        autoCorrect={false}
        style={[textStyle, style]}
        className={cn("h-full flex-1 text-body-md text-on-surface placeholder:text-on-surface-subtlest web:outline-none", className)}
        {...props}
      />
    </View>
  );
}

export function CommandList({ className, ...props }: React.ComponentProps<typeof ScrollView>) {
  return <ScrollView keyboardShouldPersistTaps="handled" className={cn("max-h-72", className)} {...props} />;
}

export function CommandEmpty({ className, children, ...props }: React.ComponentProps<typeof View>) {
  const { search } = useCommand();
  const anyVisible = React.useContext(EmptyState);
  if (anyVisible || !search) return null;
  return (
    <View className={cn("py-6", className)} {...props}>
      <Text className="text-center text-on-surface-subtle">{children}</Text>
    </View>
  );
}

export function CommandGroup({ className, heading, children, ...props }: React.ComponentProps<typeof View> & { heading?: string }) {
  return (
    <View role="group" className={cn("p-1", className)} {...props}>
      {heading ? (
        <Text variant="caption" className="px-2 py-1.5">
          {heading}
        </Text>
      ) : null}
      <GroupContext.Provider value={heading}>{children}</GroupContext.Provider>
    </View>
  );
}

export function CommandSeparator({ className, ...props }: React.ComponentProps<typeof View>) {
  return <View className={cn("-mx-1 h-0 border-t border-line", className)} {...props} />;
}

export interface CommandItemProps extends Omit<React.ComponentProps<typeof Pressable>, "children"> {
  /** What the search matches; defaults to the text children. */
  value?: string;
  onSelect?: (value: string) => void;
  children?: React.ReactNode;
}

export function CommandItem({ className, value, onSelect, disabled, children, ...props }: CommandItemProps) {
  const { search, filter, report } = useCommand();
  const id = React.useId();
  const text = value ?? textOf(children);
  const visible = !search || filter(text, search);
  React.useEffect(() => {
    report(id, visible);
    return () => report(id, false);
  }, [id, visible, report]);
  if (!visible) return null;
  return (
    <TextClassContext.Provider value={cn("text-body-md text-on-surface", disabled && "text-on-disabled")}>
      <Pressable
        role="button"
        disabled={disabled}
        aria-disabled={disabled || undefined}
        onPress={() => onSelect?.(text)}
        className={cn("min-h-menu-item flex-row items-center gap-2 rounded-sm px-2 active:bg-overlay-pressed web:hover:bg-overlay-hover", focusRing, className)}
        {...props}
      >
        {children}
      </Pressable>
    </TextClassContext.Provider>
  );
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

export function CommandShortcut({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text variant="caption" className={cn("ml-auto", className)} {...props} />;
}
