import { useRootContext } from "@rn-primitives/popover";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react-native";
import * as React from "react";
import { cn } from "../lib/utils";
import { useControllable } from "../lib/use-controllable";
import { Button } from "./button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./command";
import { Icon } from "./icon";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Text } from "./text";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  id?: string;
  /** Set by Field. */
  nativeID?: string;
  "aria-labelledby"?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

/** A Select you can search: pick one option from a long list by typing. Works inside Field. */
export function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results.",
  disabled,
  invalid,
  className,
  ...props
}: ComboboxProps) {
  const [current, setCurrent] = useControllable<string | undefined>(value, defaultValue, onValueChange);
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.value === current);
  const closeRef = React.useRef<() => void>(() => {});
  const close = () => closeRef.current();
  return (
    <Popover onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={cn("w-full justify-between", invalid && "border-line-negative", className)}
          {...props}
        >
          <Text numberOfLines={1} className={cn("flex-1 font-normal", !selected && "text-on-surface-subtlest")}>
            {selected?.label ?? placeholder}
          </Text>
          <Icon as={ChevronsUpDownIcon} className="text-on-surface-subtlest" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        <Command>
          <CloseBridge onReady={(fn) => (closeRef.current = fn)} />
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.label}
                  disabled={o.disabled}
                  onSelect={() => {
                    setCurrent(o.value === current ? undefined : o.value);
                    close();
                  }}
                >
                  <Text className="flex-1">{o.label}</Text>
                  {o.value === current ? <Icon as={CheckIcon} /> : null}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/** The popover primitive has no `open` prop; this hands its close function to the Combobox. */
function CloseBridge({ onReady }: { onReady: (close: () => void) => void }) {
  const { onOpenChange } = useRootContext();
  onReady(() => onOpenChange(false));
  return null;
}
