import { AspectRatio } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Primitives/Aspect ratio" } satisfies Meta;
export default meta;

export const AspectRatioStory: StoryObj = {
  name: "Aspect ratio",
  render: () => (
    <div className="grid max-w-lg grid-cols-2 gap-4">
      <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-lg bg-surface-3 text-caption text-on-surface-subtle">
        16 / 9
      </AspectRatio>
      <AspectRatio ratio={1} className="flex items-center justify-center rounded-lg bg-surface-3 text-caption text-on-surface-subtle">
        1 / 1
      </AspectRatio>
    </div>
  ),
};
