import { PRICES, RETENTION } from "@kit/examples/data";
import { movingAverage } from "@kit/ui";
import type { Meta } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { overview, story } from "../../cases";

/**
 * Charts: one family per story. Colours are the chart-* roles (chart-up / chart-down for prices), so every theme and
 * mode recolours them; run the stories in dark mode from the toolbar. The cases live in @kit/examples, so the Expo
 * catalog shows the same ones on native.
 */
export default { title: "Components/Data/Chart" } satisfies Meta;

const PRICES_MA = movingAverage(PRICES, "close", 3);

/** Every chart draws something: waits for Recharts to measure the container and paint. */
const painted = (el: HTMLElement, selector: string) =>
  // kit-allow: DOM query selector, not a class
  waitFor(() => expect(el.querySelectorAll(selector).length).toBeGreaterThan(0));

/** The colour a token role has in the current theme and mode, as the browser computes it. */
function roleColor(el: HTMLElement, role: string) {
  const probe = document.createElement("span");
  probe.style.color = `var(--kit-${role})`;
  el.appendChild(probe);
  const c = getComputedStyle(probe).color;
  probe.remove();
  return c;
}
/** Marks are drawn in their role's colour (a missing variable would paint them black). */
const filledWith = (el: HTMLElement, selector: string, role: string, attr: "fill" | "stroke" = "fill") =>
  waitFor(() => {
    // kit-allow: DOM query selector, not a class
    const mark = el.querySelector(selector) as SVGElement | null;
    expect(mark).not.toBeNull();
    expect(getComputedStyle(mark!)[attr]).toBe(roleColor(el, role));
  });

export const Overview = overview("chart");
export const BarLine = story("chart", "BarLine", {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: /sütun grafik/ })).toBeVisible();
    await filledWith(canvasElement, ".recharts-bar-rectangle path", "chart-1");
  },
});
export const KPI = story("chart", "KPI", {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("₺184.320")).toBeVisible();
    // The direction is in words for screen readers, not only in colour.
    await expect(canvas.getAllByText("Artış")).toHaveLength(2);
    await expect(canvas.getAllByText("Düşüş")).toHaveLength(2);
    await expect(canvas.getByRole("img", { name: "Haftalık ziyaret artıyor" })).toBeVisible();
    // kit-allow: DOM query selector, not a class
    await filledWith(canvasElement, '[data-slot="sparkline"] path:last-child', "chart-up", "stroke");
  },
});
export const StackedArea = story("chart", "StackedArea", {
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-area-area"),
});
export const HorizontalBar = story("chart", "HorizontalBar", {
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-bar-rectangle"),
});
export const Composed = story("chart", "Composed", {
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-reference-line"),
});
export const Pie = story("chart", "Pie", {
  play: async ({ canvasElement }) => {
    await filledWith(canvasElement, ".recharts-sector", "chart-1");
    // The legend names each slice after its channel.
    await waitFor(() => expect(within(canvasElement).getAllByText("Mağaza")).toHaveLength(2));
  },
});
export const Radar = story("chart", "Radar", {
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-radar-polygon"),
});
export const Scatter = story("chart", "Scatter", {
  play: async ({ canvasElement }) => painted(canvasElement, ".recharts-scatter-symbol"),
});
export const Funnel = story("chart", "Funnel", {
  play: async ({ canvasElement }) => filledWith(canvasElement, ".recharts-funnel-trapezoid path", "chart-1"),
});
export const Candles = story("chart", "Candles", {
  play: async ({ canvasElement }) => {
    // kit-allow: DOM query selector, not a class
    await waitFor(() => expect(canvasElement.querySelectorAll('[data-slot="candle"]').length).toBe(PRICES.length));
    // kit-allow: DOM query selector, not a class
    const ups = canvasElement.querySelectorAll('[data-slot="candle"][data-direction="up"]').length;
    await expect(ups).toBe(PRICES.filter((p) => p.close >= p.open).length);
    // kit-allow: DOM query selector, not a class
    await filledWith(canvasElement, '[data-slot="candle"][data-direction="up"] rect', "chart-up");
    // kit-allow: DOM query selector, not a class
    await filledWith(canvasElement, '[data-slot="candle"][data-direction="down"] rect', "chart-down");
    // The moving average starts on day 3: (41,8 + 40,4 + 41,6) / 3 on day 4 is 41,27.
    await expect(PRICES_MA[1]!.closeOrt).toBeUndefined();
    await expect(PRICES_MA[3]!.closeOrt).toBe(41.27);
    await filledWith(canvasElement, ".recharts-line-curve", "chart-4", "stroke");
  },
});
export const Depth = story("chart", "Depth", {
  play: async ({ canvasElement }) => {
    await filledWith(canvasElement, ".recharts-area-curve", "chart-up", "stroke");
    await waitFor(() => expect(within(canvasElement).getByText("Satış")).toBeVisible());
  },
});
export const DropOff = story("chart", "DropOff", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const meters = c.getAllByRole("meter");
    await expect(meters).toHaveLength(5);
    // Ürün sayfası: 6420 of 12840 is half.
    await expect(meters[1]).toHaveAttribute("aria-valuenow", "50");
    // The largest absolute loss is Ziyaret → Ürün sayfası (6420), marked in words.
    await expect(c.getByText(/6\.420 kişi ayrıldı .*En büyük kayıp/)).toBeVisible();
  },
});
export const Retention = story("chart", "Retention", {
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("columnheader", { name: "Hafta 4" })).toBeVisible();
    await expect(c.getAllByRole("row")).toHaveLength(RETENTION.length + 1);
    await expect(c.getByRole("rowheader", { name: "11 Kas" })).toBeVisible();
  },
});
export const Lifecycle = story("chart", "Lifecycle", {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(within(canvasElement).getByText("Kaybedilen")).toBeVisible());
    await filledWith(canvasElement, ".recharts-bar-rectangle path", "chart-1");
  },
});
