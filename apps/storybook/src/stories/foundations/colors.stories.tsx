import { tokens, type Role } from "@kit/tokens";
import { useTheme } from "@kit/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Foundations/Colors" } satisfies Meta;
export default meta;

const GROUPS: Record<string, Role[]> = {
  "Fills (bg-*)": ["surface-1", "surface-2", "surface-3", "inverse", "brand", "brand-hover", "brand-pressed", "brand-subtle", "brand-mark", "neutral-subtle", "neutral-mark", "negative", "negative-subtle", "positive", "positive-subtle", "warning", "warning-subtle", "info", "info-subtle", "disabled", "selected"],
  "Text and icons (text-on-*)": ["on-surface", "on-surface-subtle", "on-surface-subtlest", "on-surface-brand", "on-surface-negative", "on-surface-positive", "on-surface-warning", "on-surface-info", "on-disabled", "on-brand", "on-negative", "on-positive", "on-warning", "on-info", "on-inverse"],
  "Lines (border-line-*)": ["line", "line-input", "line-control", "line-brand", "line-negative", "line-focus", "line-disabled"],
  Charts: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"],
};

function Swatches() {
  const { theme, resolvedMode } = useTheme();
  const values = tokens.themes[theme][resolvedMode];
  return (
    <div className="flex flex-col gap-8">
      {Object.entries(GROUPS).map(([title, roles]) => (
        <section key={title} className="flex flex-col gap-3">
          <h2 className="text-heading-sm text-on-surface">{title}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {roles.map((r) => (
              <div key={r} className="flex flex-col gap-1.5">
                <div className="h-14 rounded-md border border-line" style={{ background: `var(--kit-${r})` }} />
                <code className="text-code text-on-surface">{r}</code>
                <span className="text-caption text-on-surface-subtlest">{values[r]}</span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export const Roles: StoryObj = { render: () => <Swatches /> };
