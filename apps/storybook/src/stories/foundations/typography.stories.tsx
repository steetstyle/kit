import { tokens } from "@kit/tokens";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Foundations/Typography" } satisfies Meta;
export default meta;

const SAMPLE = "Çağrı İşık ğüşıöç — 1.240,00 ₺";
const CLASSES: Record<string, string> = {
  display: "text-display",
  "heading-lg": "text-heading-lg",
  "heading-md": "text-heading-md",
  "heading-sm": "text-heading-sm",
  "body-lg": "text-body-lg",
  "body-md": "text-body-md",
  label: "text-label",
  caption: "text-caption",
  code: "text-code",
};

export const Styles: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-4">
      {Object.entries(tokens.typography).map(([name, s]) => (
        <div key={name} className="flex flex-col gap-1 border-b border-line pb-4">
          <span className="text-caption text-on-surface-subtlest">
            text-{name} · {s.size}/{s.lineHeight} · {s.weight} · {s.family}
          </span>
          <span className={`${CLASSES[name]} text-on-surface`}>{SAMPLE}</span>
        </div>
      ))}
    </div>
  ),
};
