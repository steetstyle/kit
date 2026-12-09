import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  framework: { name: "@storybook/react-vite", options: {} },
  async viteFinal(cfg) {
    cfg.plugins = [...(cfg.plugins ?? []), tailwindcss()];
    // @kit/examples pins the Expo app's React; one React copy (this app's) must serve every package.
    cfg.resolve = { ...cfg.resolve, dedupe: [...(cfg.resolve?.dedupe ?? []), "react", "react-dom"] };
    return cfg;
  },
};

export default config;
