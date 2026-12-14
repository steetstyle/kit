"use client";

// The web side of the shared Kit nodes (../react/shared.tsx): @kit/ui parts plus the few web-specific pieces.
import * as Kit from "@kit/ui";
import { Calendar, ChartContainer, cn, Kbd as KitKbd, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, type ChartConfig } from "@kit/ui";
import * as React from "react";
import { createSharedNodes, KIT_UI_PARTS, type ChartFrameProps, type KitUi, type KitUiPart } from "../react/shared.tsx";
import { flexStyle, lucideIcon } from "./kit.tsx";

const parts = Object.fromEntries(KIT_UI_PARTS.map((k) => [k, (Kit as unknown as Record<string, unknown>)[k]])) as KitUi extends Record<KitUiPart, infer C> ? Record<KitUiPart, C> : never;

function Box({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-col", className)} {...props} />;
}

function Txt(props: React.ComponentProps<"span">) {
  return <span {...props} />;
}

function Keys({ keys, style }: { keys: string[]; style?: unknown }) {
  return (
    <span className="inline-flex items-center gap-1 self-start" style={style as React.CSSProperties}>
      {keys.map((k, i) => (
        <React.Fragment key={i}>
          {i ? <span className="text-caption text-on-surface-subtle">+</span> : null}
          <KitKbd>{k}</KitKbd>
        </React.Fragment>
      ))}
    </span>
  );
}

function Tip({ text, children }: { text: string; children: React.ReactElement }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent>{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/** react-day-picker names days and months in English unless told: Intl gives them in the surface's language. */
function DayPicker({ value, onChange, locale, label }: { value?: Date; onChange: (d: Date | undefined) => void; locale?: string; label: string }) {
  const tr = locale?.toLowerCase().startsWith("tr") ?? false;
  return (
    <Calendar
      mode="single"
      selected={value}
      defaultMonth={value}
      onSelect={onChange}
      weekStartsOn={tr ? 1 : 0}
      aria-label={label}
      className="rounded-md border border-line"
      formatters={{
        formatCaption: (d) => d.toLocaleDateString(locale, { month: "long", year: "numeric" }),
        formatWeekdayName: (d) => d.toLocaleDateString(locale, { weekday: "short" }),
      }}
      labels={{
        labelDayButton: (d, m) => `${d.toLocaleDateString(locale, { dateStyle: "full" })}${m.selected ? (tr ? ", seçili" : ", selected") : ""}`,
        labelGrid: (d) => d.toLocaleDateString(locale, { month: "long", year: "numeric" }),
        labelNext: () => (tr ? "Sonraki ay" : "Next month"),
        labelPrevious: () => (tr ? "Önceki ay" : "Previous month"),
      }}
    />
  );
}

/** A figure: the title as its caption, the picture as one image, and the numbers as a table for screen readers. */
function ChartFrame({ node, title, description, columns, rows, className, config, children }: ChartFrameProps) {
  return (
    <figure style={flexStyle(node)} className="flex min-w-0 flex-col gap-2">
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-label font-medium text-on-surface">{title}</span>
        {description ? <span className="text-caption text-on-surface-subtle">{description}</span> : null}
      </figcaption>
      <ChartContainer config={config as ChartConfig} role="img" aria-label={title} className={className}>
        {children as React.ReactElement}
      </ChartContainer>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={i} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {v}
                  </th>
                ) : (
                  <td key={j}>{v}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export const webUi: KitUi = {
  ...parts,
  platform: "web",
  Box,
  Txt,
  icon: (name, className) => {
    const I = typeof name === "string" ? lucideIcon(name) : undefined;
    return I ? <I aria-hidden className={className} /> : null;
  },
  press: (fn) => ({ onClick: fn }),
  link: (fn) => ({
    href: "#",
    onClick: (e: React.MouseEvent) => {
      e.preventDefault();
      fn();
    },
  }),
  select: (fn) => ({ onSelect: fn }),
  flexStyle: (node) => flexStyle(node),
  Kbd: Keys,
  Tip,
  DayPicker,
  ChartFrame,
};

export const webSharedNodes = createSharedNodes(webUi);
