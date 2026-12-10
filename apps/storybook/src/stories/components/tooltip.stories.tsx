import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Components/Tooltip" } satisfies Meta;
export default meta;

export const TooltipStory: StoryObj = {
  name: "Overview",
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost">Üzerine gelin</Button>
      </TooltipTrigger>
      <TooltipContent>Kısa ipucu</TooltipContent>
    </Tooltip>
  ),
};
