import { Button, Popover, PopoverContent, PopoverTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Components/Popover" } satisfies Meta;
export default meta;

export const PopoverStory: StoryObj = {
  name: "Overview",
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Filtre</Button>
      </PopoverTrigger>
      <PopoverContent>
        <p className="text-body-md">Tarih ve durum filtreleri burada.</p>
      </PopoverContent>
    </Popover>
  ),
};
