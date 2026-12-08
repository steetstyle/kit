# Changelog

All notable changes. Breaking changes (renamed roles, props, components) are marked **Breaking**.

## Unreleased

- Fix: `@kit/examples` has its own `tsconfig.json` (extends `@kit/tsconfig/react-library.json`), so Vite compiles its JSX with the automatic runtime. The Storybook stories "Patterns / Screens / Sign in" and "All Components" no longer fail with "React is not defined".
- Fix: `@kit/examples` declares `react` and `@types/react` as dev dependencies, so the web apps type-check its screens.
- Fix: `apps/expo` maps `react` and `react-native` to its own copies in `tsconfig.json`, so shared packages type-check against the same React Native as the app. Native showcase avatars have `alt` text.

## 0.2.0 — new palette

- **Breaking**: the palette is no longer Tailwind's. New OKLCH ramps: `steel` (cool neutrals with a deep dark-mode base), brand hues `electric`, `coral`, `volt`, chart hue `grape`, status hues `crimson`, `mint`, `sun`, `azure`.
- **Breaking**: themes are now `electric` (default, white text on #2f54ff), `coral` (ink text on #ff6a3d, radius 16) and `volt` (ink text on #b6f500, radius 4). `neutral`, `violet` and `ocean` are gone; pass `defaultTheme="electric"` or run `pnpm theme add` for your own.
- `kit-theme` reads surfaces, track and ink from the token file instead of fixed greys, so it keeps working after a palette change.

## 0.1.0 — initial starter

- `@kit/tokens`: three-layer token model (palette → theme system → roles), themes (replaced in 0.2.0), light / dark modes, densities `compact`, `comfortable`, `touch`. Outputs Tailwind v4 CSS, NativeWind preset + runtime variables, TS values and `TOKENS.md`. Every text / non-text pair is measured in every theme and mode.
- `kit-check`: palette classes, raw colours, arbitrary values, role families, text-on-fill pairs, `dark:`, case transforms, type and shadow scales.
- `kit-theme`: generate a theme from one brand colour or import a shadcn theme CSS, with contrast checks.
- `@kit/ui` (web, 27 components) and `@kit/ui-native` (24 components) with the same API; parity test.
- shadcn registries for web and native, with `CATALOG.md`.
- Apps: Next.js, Vite, Expo, Storybook (story tests with axe).
