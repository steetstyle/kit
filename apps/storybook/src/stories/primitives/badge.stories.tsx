import { Badge } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Primitives/Badge" } satisfies Meta;
export default meta;

const TONES = ["neutral", "brand", "positive", "warning", "negative", "info"] as const;

export const Badges: StoryObj = {
  name: "Overview",
  render: () => (
    <div className="flex flex-col gap-3">
      {(["soft", "solid", "outline"] as const).map((a) => (
        <div key={a} className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Badge key={t} tone={t} appearance={a}>
              {t}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};
