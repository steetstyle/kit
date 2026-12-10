"use client";

import { CalendarIcon } from "lucide-react";
import * as React from "react";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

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
  const [inner, setInner] = React.useState<Date | undefined>(defaultValue);
  const [open, setOpen] = React.useState(false);
  const date = value ?? inner;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          data-slot="date-picker"
          variant="outline"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          className={cn("w-full justify-start font-normal", !date && "text-on-surface-subtlest", invalid && "border-line-negative", className)}
          {...props}
        >
          <CalendarIcon />
          {date ? date.toLocaleDateString(locale, { dateStyle: "long" }) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start" aria-label={props["aria-label"] ?? placeholder}>
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date}
          onSelect={(next) => {
            setInner(next);
            onValueChange?.(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
