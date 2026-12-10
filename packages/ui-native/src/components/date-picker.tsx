import { useRootContext } from "@rn-primitives/popover";
import { CalendarIcon } from "lucide-react-native";
import { cn } from "../lib/utils";
import { useControllable } from "../lib/use-controllable";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Icon } from "./icon";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Text } from "./text";

export interface DatePickerProps {
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (value: Date | undefined) => void;
  placeholder?: string;
  /** BCP 47 tag for the shown date, e.g. "tr-TR". */
  locale?: string;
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

/** A button that shows the chosen date and opens a Calendar in a popover. Works inside Field. */
export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select a date",
  locale,
  disabled,
  invalid,
  className,
  ...props
}: DatePickerProps) {
  const [date, setDate] = useControllable<Date | undefined>(value, defaultValue, onValueChange);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" disabled={disabled} aria-invalid={invalid || undefined} className={cn("w-full justify-start", invalid && "border-line-negative", className)} {...props}>
          <Icon as={CalendarIcon} />
          <Text className={cn("font-normal", !date && "text-on-surface-subtlest")}>
            {date ? date.toLocaleDateString(locale, { dateStyle: "long" }) : placeholder}
          </Text>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <PickerCalendar date={date} locale={locale} onPick={setDate} />
      </PopoverContent>
    </Popover>
  );
}

function PickerCalendar({ date, locale, onPick }: { date: Date | undefined; locale?: string; onPick: (d: Date | undefined) => void }) {
  const { onOpenChange } = useRootContext();
  return (
    <Calendar
      mode="single"
      selected={date}
      defaultMonth={date}
      locale={locale}
      onSelect={(next) => {
        onPick(next);
        onOpenChange(false);
      }}
    />
  );
}
