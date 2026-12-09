import { tokens } from "@kit/tokens";
import { Text, type TextVariant } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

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

const VARIANTS: TextVariant[] = ["display", "h1", "h2", "h3", "lead", "body", "label", "caption", "code"];

/** The Text component (shadcn "typography"): the same variants as the native Text. */
export const TextComponent: StoryObj = {
  name: "Text component",
  render: () => (
    <div className="flex flex-col gap-3">
      {VARIANTS.map((v) => (
        <div key={v} className="flex items-baseline gap-4">
          <span className="w-16 shrink-0 text-caption text-on-surface-subtlest">{v}</span>
          <Text variant={v}>{v === "code" ? "pnpm tokens" : SAMPLE}</Text>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The element follows the variant, so the heading outline is right without extra props.
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(2);
    await expect(canvas.getByRole("heading", { level: 3 })).toBeInTheDocument();
  },
};
