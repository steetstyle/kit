// No "use client": layouts on the server (Next.js App Router) call this.
export type Mode = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "kit-theme";

/** Inline script for <head>: applies the stored theme, mode and density before the first paint. */
export function themeScript({ defaultTheme = "electric", defaultMode = "system" }: { defaultTheme?: string; defaultMode?: Mode } = {}) {
  return `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})||"{}");var r=document.documentElement;var t=s.theme||${JSON.stringify(defaultTheme)};var m=s.mode||${JSON.stringify(defaultMode)};if(m==="system")m=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";r.dataset.theme=t;r.dataset.mode=m;r.classList.toggle("dark",m==="dark");if(s.density)r.dataset.density=s.density;}catch(e){}})();`;
}
