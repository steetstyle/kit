import {
  Button,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  Card,
  CardContent,
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { expect, screen, userEvent, within } from "storybook/test";

const meta = { title: "Components/Layout" } satisfies Meta;
export default meta;

export const DrawerStory: StoryObj = {
  name: "Drawer",
  render: () => (
    <div className="flex gap-2">
      {(["bottom", "right", "left", "top"] as const).map((direction) => (
        <Drawer key={direction} direction={direction}>
          <DrawerTrigger asChild>
            <Button variant="outline">{direction}</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Sepetim</DrawerTitle>
              <DrawerDescription>2 ürün · 1.249,90 ₺</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <Button>Ödemeye geç</Button>
              <DrawerClose asChild>
                <Button variant="outline">Alışverişe devam et</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "bottom" }));
    const dialog = await screen.findByRole("dialog");
    await expect(within(dialog).getByText("Sepetim")).toBeVisible();
    await userEvent.click(within(dialog).getByRole("button", { name: "Alışverişe devam et" }));
  },
};

export const CarouselStory: StoryObj = {
  name: "Carousel",
  render: () => (
    <div className="flex flex-col gap-10 px-14">
      <Carousel className="w-full max-w-xs" aria-label="Ürünler">
        <CarouselContent>
          {["Ürün 1", "Ürün 2", "Ürün 3", "Ürün 4"].map((t) => (
            <CarouselItem key={t}>
              <Card>
                <CardContent className="flex aspect-square items-center justify-center text-heading-md">{t}</CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next slide" });
    const prev = canvas.getByRole("button", { name: "Previous slide" });
    await expect(prev).toBeDisabled();
    await userEvent.click(next);
    await expect(prev).toBeEnabled();
  },
};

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
  name: "Chart",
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

export const ResizableStory: StoryObj = {
  name: "Resizable",
  render: () => (
    <div className="flex flex-col gap-6">
      <ResizablePanelGroup orientation="horizontal" className="h-40 max-w-xl rounded-md border border-line">
        <ResizablePanel defaultSize={30} minSize={15}>
          <div className="flex h-full items-center justify-center text-body-md">Liste</div>
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Liste genişliği" />
        <ResizablePanel defaultSize={70}>
          <ResizablePanelGroup orientation="vertical">
            <ResizablePanel defaultSize={60}>
              <div className="flex h-full items-center justify-center text-body-md">Ayrıntı</div>
            </ResizablePanel>
            <ResizableHandle aria-label="Ayrıntı yüksekliği" />
            <ResizablePanel defaultSize={40}>
              <div className="flex h-full items-center justify-center text-body-md">Notlar</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const handle = within(canvasElement).getByRole("separator", { name: "Liste genişliği" });
    await expect(handle).toBeVisible();
    handle.focus();
    const before = handle.getAttribute("aria-valuenow");
    await userEvent.keyboard("{ArrowRight}");
    await expect(handle.getAttribute("aria-valuenow")).not.toBe(before);
  },
};
