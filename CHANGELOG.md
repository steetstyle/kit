# Changelog

All notable changes. Breaking changes (renamed roles, props, components) are marked **Breaking**.

## Unreleased

- **Expo SDK 54 → 58.** `apps/expo` moves to `expo` ~58.1, `expo-router` ~58.0.33, React Native 0.88.1 and React 19.3.0, with the native modules SDK 58 lists (Reanimated 4.7.1, Worklets 0.13.0, Screens ~4.30.1, Safe Area Context ~5.11.1, SVG 15.16.0, react-native-web ~0.21.4) and TypeScript ~6.0.3. `@expo/metro-runtime` is now a direct dependency, so pnpm cannot keep the SDK 54 copy. `@kit/ui-native` and `@kit/examples` develop against the same React Native and React. Patch releases newer than 7 days (`expo` 58.1.2, `react-native` 0.88.2 …) wait for `minimumReleaseAge`.
- Fix: `apps/expo/tsconfig.typecheck.json` maps `react-native` to `types_generated/index.d.ts`. React Native 0.88 declares its types only in `exports`, which a `paths` entry to the folder does not read.
- Fix: native `AlertDialog` registers `Overlay` and `Content` with `cssInterop` on native only. On web they are Radix DOM elements, and the style conversion turned Radix's unset `pointerEvents` into a "styleq" error.
- New components on web and native (shadcn group A): `Accordion`, `AlertDialog`, `AspectRatio`, `Breadcrumb`, `ButtonGroup`, `Collapsible`, `Empty`, `InputGroup`, `Item`, `Pagination`, `ScrollArea`, `Slider`, `Toggle`, `ToggleGroup`. Each one has a story with a play test, a registry entry and a place in the native showcase. Native adds `@rn-primitives/accordion`, `alert-dialog`, `aspect-ratio`, `collapsible`, `slider`, `toggle` and `toggle-group`.
- New components (shadcn group B): `Calendar`, `DatePicker`, `Command`, `Combobox`, `InputOTP`, `Drawer`, `Carousel`, `Resizable` (`ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle`) on web and native, and `Chart`. Web `Chart` wraps Recharts; native `Chart` draws bars and lines with `react-native-svg` and keeps the Recharts names (`BarChart`, `LineChart`, `Bar`, `Line`, `XAxis`, `CartesianGrid`, `ChartTooltip`, `ChartLegend`), so `fill="var(--color-sales)"` works on both. Press a bar or point on native to see the tooltip; `parity.json` lists the native-only chart parts. Web uses `react-day-picker`, `cmdk`, `input-otp`, `vaul`, `embla-carousel-react`, `recharts` and `react-resizable-panels`; native builds the same API from React Native parts with no new packages. `DatePicker` and `Combobox` take `value` / `onValueChange` / `invalid` and work inside `Field`. Web `ResizablePanel` sizes are percentages when numbers (the library reads numbers as pixels). Native differences: `Calendar` takes a BCP 47 `locale` string and `Drawer` has no drag gesture.
- New components (shadcn group C): `HoverCard`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Sidebar` (with `SidebarProvider`, `useSidebar` and the group / menu parts) and `DataTable` on web and native. Native adds `@rn-primitives/hover-card`, `context-menu`, `menubar` and `navigation-menu`; both platforms use `@tanstack/react-table` 8 for `DataTable`. `DataTable` sorts text with `Intl.Collator`; pass `locale="tr-TR"` so "Çağla" sorts with C. Web `Sidebar` becomes a `Sheet` below 768px and has an icon rail; native becomes a `Drawer` and `collapsible="icon"` hides it completely. Radix `CheckboxItem` takes `checked`, not `defaultChecked`.
- Fix: native `ThemeProvider` reads the system colour scheme from React Native, not from NativeWind. NativeWind's `setColorScheme` made React warn about components that had not mounted yet (development only); modes already come from token variables, so nothing else changes. `docs/architecture.md` says so.
- `pnpm --filter @kit/storybook test:stories:matrix` runs every story test (render, play, axe contrast) in each of the 3 themes × 2 modes × 3 densities; pass a theme, mode or density to narrow it. All 18 runs pass.
- `@kit/ui` gets `Text` (shadcn "typography") with the same variants as the native `Text`: `display`, `h1`–`h3`, `lead`, `body`, `label`, `caption`, `code`. Headings render as `h1`–`h3`, so the outline follows the variant. `text` is no longer native-only in `parity.json`.
- `InputGroup` works inside `Field` on both platforms: it passes the label, description and error props to `InputGroupInput`.
- Native `ScrollArea` is a `ScrollView`; the platform draws the scroll bars, so `ScrollBar` is web-only (`parity.json`). Native `Slider` has one thumb; screen readers change it by `step`.
- Fix: `@kit/examples` has its own `tsconfig.json` (extends `@kit/tsconfig/react-library.json`), so Vite compiles its JSX with the automatic runtime. The Storybook stories "Patterns / Screens / Sign in" and "All Components" no longer fail with "React is not defined".
- Fix: `@kit/examples` declares `react` 19.1.0, `@types/react` ~19.1.10 and `react-native` 0.81.5 as dev dependencies (the Expo app's versions), so its screens type-check and Expo does not load a second React. The web apps still bundle their own React 19.3; Storybook dedupes `react` and `react-dom` so story tests run on one copy.
- `react-native` 0.81.4 → 0.81.5 in `apps/expo` and `@kit/ui-native` (the version Expo SDK 54 expects).
- Fix: `Field` now reaches the `Select` trigger on both platforms. `Select` takes the props `Field` gives its control (web: `id`, `aria-describedby`, `aria-invalid`, `aria-required`; native: `nativeID`, `aria-labelledby`, `invalid`) and passes them to `SelectTrigger`, so the label, description and error are announced and the invalid border shows. Before, they were dropped on `Select`.
- Fix: `@kit/ui-native` `SelectItem` and `SelectValue` are registered with `cssInterop` on native only. On web they render Radix DOM elements, where the style object was an invalid inline style ("Unsupported style property") and the items lost their classes.
- Examples: the showcase progress bar is labelled "Yükleme durumu", and a hidden "Bileşenler" heading keeps the heading order h1 → h2 → h3. All 20 story tests (render, play, axe) pass.
- Fix: `apps/expo` type-checks with `tsconfig.typecheck.json`, which maps `react` and `react-native` to the app's own copies, so shared packages are checked against the same React Native as the app. The paths are not in `tsconfig.json` because Expo turns them into Metro aliases.
- Fix: `@kit/ui` `Spinner` takes its props from the icon component; `@kit/ui-native` `SelectTrigger` and `DropdownMenuCheckboxItem` accept function children with the press state, as `Button` does.
- Fix: `@kit/ui-native` registers NativeWind's `cssInterop` for every primitive that takes a `className` (Avatar, Checkbox, Dialog, DropdownMenu, Label, Popover, Progress, RadioGroup, Select, Separator, Switch, Tabs), so they are styled in the Expo app. Native showcase avatars have `alt` text.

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
