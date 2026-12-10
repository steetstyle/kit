import { tokens } from "@kit/tokens";
import { ThemeProvider, Toaster, TooltipProvider } from "@kit/ui";
import type { Decorator, Preview } from "@storybook/react-vite";
import "../src/storybook.css";

const themes = Object.keys(tokens.themes);
const densities = Object.keys(tokens.density);

const withTheme: Decorator = (Story, ctx) => {
  const { theme, mode, density } = ctx.globals as { theme: string; mode: "light" | "dark"; density: string };
  return (
    <ThemeProvider
      key={`${theme}-${mode}-${density}`}
      defaultTheme={theme as never}
      defaultMode={mode}
      defaultDensity={density === "auto" ? undefined : (density as never)}
      persist={false}
    >
      <TooltipProvider>
        {/* parameters.bleed: full-page screens (app shells) draw edge to edge, like the real app. */}
        <div className={ctx.parameters.bleed ? "min-h-dvh bg-surface-1 text-on-surface" : "min-h-dvh bg-surface-1 p-6 text-on-surface"}>
          <Story />
        </div>
        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  );
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: { description: "Theme", toolbar: { icon: "paintbrush", items: themes, dynamicTitle: true } },
    mode: { description: "Mode", toolbar: { icon: "contrast", items: ["light", "dark"], dynamicTitle: true } },
    density: { description: "Density", toolbar: { icon: "component", items: ["auto", ...densities], dynamicTitle: true } },
  },
  // scripts/matrix.mjs sets VITE_KIT_* to run every story in each theme, mode and density.
  initialGlobals: {
    theme: import.meta.env.VITE_KIT_THEME ?? themes[0],
    mode: import.meta.env.VITE_KIT_MODE ?? "light",
    density: import.meta.env.VITE_KIT_DENSITY ?? "comfortable",
  },
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true },
    // Story tests fail on accessibility violations (axe).
    a11y: { test: "error" },
    options: { storySort: { order: ["Foundations", "Primitives", "Components", "Patterns", "Screens"] } },
  },
};

export default preview;
