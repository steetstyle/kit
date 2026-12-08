import { themeScript } from "@kit/ui/lib/theme-script";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Inlines the theme script in <head> so the stored theme applies before the first paint. */
const kitTheme = (): Plugin => ({
  name: "kit-theme-script",
  transformIndexHtml: () => [{ tag: "script", children: themeScript({ defaultTheme: "electric" }), injectTo: "head-prepend" }],
});

export default defineConfig({
  plugins: [react(), tailwindcss(), kitTheme()],
});
