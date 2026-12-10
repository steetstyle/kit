import { Progress, Skeleton, Spinner } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Primitives/Loading" } satisfies Meta;
export default meta;

export const Loading: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="flex max-w-md flex-col gap-4">
      <Progress value={64} aria-label="Yükleme" />
      <Spinner />
      <Skeleton className="h-control-md" />
    </div>
  ),
};
