# Kit UI — rules for AI agents and developers

Kit UI is a design-system starter: one token file drives shadcn-style components for React (web) and React Native. This file is binding for work in this repo. Product repos read `packages/tokens/AGENTS.md` instead (it ships as `node_modules/@kit/tokens/AGENTS.md`).

## Layout

| Path | Content |
|---|---|
| `packages/tokens` | `tokens/kit.tokens.json` (the source of truth), the build (`scripts/build.mjs`), `kit-check`, `kit-theme`, tests. Output in `dist/`: `kit.css` (web), `native/*` (NativeWind), `tokens.js`, `TOKENS.md` |
| `packages/ui` | Web components: React 19, Radix (`radix-ui`), Tailwind v4, cva. Registry build → `registry/` |
| `packages/ui-native` | Native components: NativeWind v4, `@rn-primitives/*`, the same names and props as `packages/ui` |
| `packages/a2ui` | A2UI (Agent to UI) renderer: protocol core (`/core`), Kit catalog for web (`/web`) and native (`/native`). See `docs/a2ui.md` |
| `packages/decisions` | Decision engine without a framework: DMN decision tables and FEEL in a dependency graph, event rules, state machines, async calls, revisions and a journal. A2UI uses it; agents manage it. See `docs/decisions.md` |
| `packages/examples` | Example screens shared by every app and Storybook (`/web`, `/native`), including the reference-style `AssistantApp` |
| `packages/tsconfig` | Shared TypeScript configs |
| `apps/next`, `apps/vite` | Web demo apps (Next.js App Router, Vite SPA) |
| `apps/expo` | Native demo app (Expo Router; also runs on web through react-native-web) |
| `apps/storybook` | Web Storybook; every story is a test (render, play, axe) |
| `scripts/` | Registry build, web/native parity test |
| `docs/` | Architecture, theming, adding a component, A2UI, decisions |

## Token model (details: `docs/architecture.md`)

1. **Palette** — raw colours (`steel.500`, `electric.600`, `ink.a12`). Only the system layer and roles use them.
2. **Themes → system** — per theme and mode: `accent`, `accent-hover`, `on-accent`, `accent-text`, `accent-line`, `accent-mark`, `focus` … A theme sets nothing else, plus `radius`, `fonts` and optional `overrides`.
3. **Roles** — what a colour is for: fills (`surface-1`, `brand`, `negative-subtle`), content (`on-surface`, `on-brand`), lines (`line`, `line-input`, `line-focus`), charts, shadows. Components use only roles.

Density (`compact`, `comfortable`, `touch`) is a separate axis: control sizes and the role spacings `inset-*` / `stack-*`. Web default comfortable (touch on coarse pointers), native default touch.

## Hard rules

1. **No raw colours, palette classes or arbitrary values** in components, examples, apps or stories. `kit-check` enforces it. A needed exception gets `// kit-allow: <reason>` on the line above.
2. **Family in the name, content named after its fill, marks carry no text** (see `packages/tokens/AGENTS.md`). The build measures every pair in `pairs` for every theme and mode and fails below WCAG 2.2 (4.5:1 text, 3:1 non-text).
3. **States**: filled actions have `-hover` / `-pressed` roles; everything else takes the overlay layer. Disabled is `bg-disabled text-on-disabled border-line-disabled`, never opacity.
4. **Same API on both platforms.** A component added to one package is added to the other in the same change, or listed in `parity.json` with a reason. `scripts/parity.test.mjs` checks names, exports and Button variants.
5. **Accessible by default**: 24×24px minimum targets (checkbox / radio keep a hit area), labelled controls, focus ring on every interactive element, `aria-invalid` + `aria-describedby` through `Field`.
6. **No `dark:` classes and no `uppercase` / `lowercase` / `capitalize`.** Modes come from tokens; case transforms break Turkish.
7. Tailwind's numeric scale is fine for layout; component heights, paddings that follow density and icon sizes use tokens.

## Working in this repo

- Language: code, comments, docs, story titles in English. Sample content inside examples is Turkish, synthetic, and exercises Turkish characters (ç ğ ı İ ö ş ü).
- A component change ships with: web + native implementation (or a `parity.json` entry), a story showing every variant and state, a line in `registry-descriptions.json`. Checklist: `docs/adding-a-component.md`.
- A design change starts in `tokens/kit.tokens.json` or with `pnpm theme add|import-shadcn` (`docs/theming.md`), never in component classes.
- Before finishing: `pnpm check` (tokens build, all unit tests, kit-check, typecheck). Before a release: `pnpm verify` (adds registry, app builds, story tests, the 18-way theme × mode × density story matrix and the native end-to-end tests in Chromium).
- Dependencies are exact-range and at least 7 days old (`minimumReleaseAge` in `pnpm-workspace.yaml`).
- Record breaking changes (renamed roles, props, components) in `CHANGELOG.md`.
