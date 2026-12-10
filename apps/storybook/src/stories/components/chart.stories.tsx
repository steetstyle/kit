import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { expect, within } from "storybook/test";

const meta = { title: "Components/Chart" } satisfies Meta;
export default meta;

const chartData = [
  { ay: "Ağustos", satis: 186, iade: 80 },
  { ay: "Eylül", satis: 305, iade: 200 },
  { ay: "Ekim", satis: 237, iade: 120 },
  { ay: "Kasım", satis: 273, iade: 190 },
  { ay: "Aralık", satis: 209, iade: 130 },
];

const chartConfig = {
  satis: { label: "Satış", color: "chart-1" },
  iade: { label: "İade", color: "chart-2" },
} satisfies ChartConfig;

export const ChartStory: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="grid max-w-3xl gap-8 sm:grid-cols-2">
      <ChartContainer config={chartConfig} className="h-56 w-full" role="img" aria-label="Aylık satış ve iade, sütun grafik">
        <BarChart data={chartData} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={(v: string) => v.slice(0, 3)} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="satis" fill="var(--color-satis)" radius={4} />
          <Bar dataKey="iade" fill="var(--color-iade)" radius={4} />
        </BarChart>
      </ChartContainer>
      <ChartContainer config={chartConfig} className="h-56 w-full" role="img" aria-label="Aylık satış, çizgi grafik">
        <LineChart data={chartData} accessibilityLayer>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="ay" tickLine={false} axisLine={false} tickFormatter={(v: string) => v.slice(0, 3)} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line dataKey="satis" type="monotone" stroke="var(--color-satis)" strokeWidth={2} dot={false} />
        </LineChart>
      </ChartContainer>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("img", { name: /sütun grafik/ })).toBeVisible();
  },
};
