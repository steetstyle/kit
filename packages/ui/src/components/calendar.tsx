"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { DayPicker } from "react-day-picker";
import type * as React from "react";
import { cn } from "../lib/utils";
import { buttonVariants } from "./button";

export type { DateRange } from "react-day-picker";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

/**
 * Month grid to pick a day, several days or a range (react-day-picker). Pass `mode`, `selected` and `onSelect`;
 * `locale` (e.g. `tr` from "react-day-picker/locale") sets day and month names.
 */
export function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  const nav = cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "relative");
  return (
    <DayPicker
      data-slot="calendar"
      showOutsideDays={showOutsideDays}
      className={cn("w-fit p-inset-control text-on-surface", className)}
      classNames={{
        root: "w-fit",
        months: "relative flex flex-col gap-4 sm:flex-row",
        month: "flex w-full flex-col gap-3",
        month_caption: "flex h-control-sm items-center justify-center",
        caption_label: "text-label font-medium",
        nav: "absolute inset-x-0 top-0 flex h-control-sm items-center justify-between",
        button_previous: nav,
        button_next: nav,
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "size-control-md flex-1 text-center text-caption font-normal text-on-surface-subtlest",
        week: "mt-1 flex w-full",
        day: "relative size-control-md p-0 text-center text-body-md",
        day_button: cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "size-full font-normal aria-selected:bg-brand aria-selected:text-on-brand aria-selected:hover:bg-brand-hover",
        ),
        selected: "[&>button]:bg-brand [&>button]:text-on-brand [&>button:hover]:bg-brand-hover",
        today: "[&>button]:border [&>button]:border-line-brand",
        outside: "[&>button]:text-on-surface-subtlest",
        disabled: "[&>button]:pointer-events-none [&>button]:text-on-disabled",
        hidden: "invisible",
        range_start: "rounded-l-md bg-brand-subtle",
        range_end: "rounded-r-md bg-brand-subtle",
        range_middle: "bg-brand-subtle [&>button]:bg-transparent [&>button]:text-on-surface",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: c }) =>
          orientation === "left" ? <ChevronLeftIcon className={cn("size-icon-md", c)} /> : <ChevronRightIcon className={cn("size-icon-md", c)} />,
      }}
      {...props}
    />
  );
}
