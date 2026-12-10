import { Calendar } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import type { DateRange } from "react-day-picker";
import { tr } from "react-day-picker/locale";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Calendar" } satisfies Meta;
export default meta;

export const CalendarStory: StoryObj = {
  name: "Overview",
  render: function Render() {
    const [day, setDay] = React.useState<Date | undefined>(new Date(2026, 11, 10));
    const [range, setRange] = React.useState<DateRange | undefined>({
      from: new Date(2026, 11, 14),
      to: new Date(2026, 11, 18),
    });
    return (
      <div className="flex flex-wrap items-start gap-6">
        <Calendar
          mode="single"
          locale={tr}
          weekStartsOn={1}
          defaultMonth={day}
          selected={day}
          onSelect={setDay}
          labels={{ labelNav: () => "Tek gün takvimi" }}
          className="rounded-md border border-line"
        />
        <Calendar
          mode="range"
          locale={tr}
          weekStartsOn={1}
          defaultMonth={range?.from}
          selected={range}
          onSelect={setRange}
          labels={{ labelNav: () => "Tarih aralığı takvimi" }}
          className="rounded-md border border-line"
        />
        <Calendar
          mode="single"
          locale={tr}
          defaultMonth={new Date(2026, 11, 1)}
          disabled={{ before: new Date(2026, 11, 5) }}
          labels={{ labelNav: () => "Sınırlı takvim" }}
          className="rounded-md border border-line"
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const calendar = within(canvasElement).getAllByRole("grid")[0];
    const day = within(calendar).getByRole("button", {
      name: /12 Aralık 2026/,
    });
    await userEvent.click(day);
    await expect(day.parentElement).toHaveAttribute("aria-selected", "true");
  },
};
