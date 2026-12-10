import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react-native";
import * as React from "react";
import { Pressable, View } from "react-native";
import { cn, focusRing } from "../lib/utils";
import { Button } from "./button";
import { Icon } from "./icon";
import { Text } from "./text";

export interface DateRange {
  from: Date | undefined;
  to?: Date | undefined;
}

type Common = {
  className?: string;
  /** Month shown first. */
  defaultMonth?: Date;
  /** BCP 47 tag for day and month names, e.g. "tr-TR" (web Calendar takes a date-fns locale object instead). */
  locale?: string;
  /** 0 = Sunday … 6 = Saturday; default 1 (Monday). */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  showOutsideDays?: boolean;
  /** Days that cannot be picked. */
  disabled?: (date: Date) => boolean;
};

export type CalendarProps = Common &
  (
    | { mode?: "single"; selected?: Date; onSelect?: (date: Date | undefined) => void }
    | { mode: "range"; selected?: DateRange; onSelect?: (range: DateRange | undefined) => void }
  );

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a?: Date, b?: Date) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Month grid to pick a day or a range. Same props as the web Calendar for `mode`, `selected`, `onSelect`. */
export function Calendar({ className, defaultMonth, locale, weekStartsOn = 1, showOutsideDays = true, disabled, ...props }: CalendarProps) {
  const first = props.mode === "range" ? props.selected?.from : props.selected;
  const [month, setMonth] = React.useState(() => {
    const base = defaultMonth ?? first ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const today = startOfDay(new Date());

  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
  const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  // 2023-01-01 was a Sunday.
  const weekdays = Array.from({ length: 7 }, (_, i) => weekdayFmt.format(new Date(2023, 0, 1 + ((weekStartsOn + i) % 7))));

  const lead = (month.getDay() - weekStartsOn + 7) % 7;
  const gridStart = addDays(month, -lead);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const weekCount = Math.ceil((lead + daysInMonth) / 7);
  const weeks = Array.from({ length: weekCount }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(gridStart, w * 7 + d)));

  const select = (date: Date) => {
    if (props.mode === "range") {
      const cur = props.selected;
      if (!cur?.from || cur.to) props.onSelect?.({ from: date, to: undefined });
      else if (date < cur.from) props.onSelect?.({ from: date, to: cur.from });
      else props.onSelect?.({ from: cur.from, to: date });
    } else {
      props.onSelect?.(sameDay(props.selected, date) ? undefined : date);
    }
  };

  const range = props.mode === "range" ? props.selected : undefined;
  const isSelected = (d: Date) => (range ? sameDay(range.from, d) || sameDay(range.to, d) : sameDay(first, d));
  const inRange = (d: Date) => !!range?.from && !!range.to && d > range.from && d < range.to;

  return (
    <View className={cn("w-fit p-inset-control", className)}>
      <View className="h-control-sm flex-row items-center justify-between">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous month"
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
        >
          <Icon as={ChevronLeftIcon} />
        </Button>
        <Text variant="label" role="heading" aria-live="polite">
          {monthLabel}
        </Text>
        <Button variant="ghost" size="icon-sm" aria-label="Next month" onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
          <Icon as={ChevronRightIcon} />
        </Button>
      </View>
      <View className="mt-2 flex-row">
        {weekdays.map((w, i) => (
          <View key={i} className="size-control-md items-center justify-center">
            <Text variant="caption">{w}</Text>
          </View>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} className="mt-1 flex-row">
          {week.map((day) => {
            const outside = day.getMonth() !== month.getMonth();
            if (outside && !showOutsideDays) return <View key={day.toISOString()} className="size-control-md" />;
            const off = disabled?.(day) ?? false;
            const selected = isSelected(day);
            return (
              <View key={day.toISOString()} className={cn("size-control-md", inRange(day) && "bg-brand-subtle")}>
                <Pressable
                  role="button"
                  disabled={off}
                  aria-selected={selected}
                  aria-disabled={off || undefined}
                  aria-current={sameDay(day, today) ? "date" : undefined}
                  aria-label={day.toLocaleDateString(locale, { dateStyle: "full" })}
                  onPress={() => select(day)}
                  className={cn(
                    "size-full items-center justify-center rounded-md",
                    focusRing,
                    sameDay(day, today) && "border border-line-brand",
                    selected ? "border-0 bg-brand active:bg-brand-pressed web:hover:bg-brand-hover" : "active:bg-overlay-pressed web:hover:bg-overlay-hover",
                  )}
                >
                  <Text className={cn(selected ? "text-on-brand" : outside && "text-on-surface-subtlest", off && "text-on-disabled")}>{day.getDate()}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
