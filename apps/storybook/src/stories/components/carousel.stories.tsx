import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, Card, CardContent } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

const meta = { title: "Components/Carousel" } satisfies Meta;
export default meta;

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
