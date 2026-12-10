# Architecture

```
tokens/kit.tokens.json
        │  pnpm tokens  (packages/tokens/scripts/build.mjs, measures contrast, fails on a gap)
        ├── dist/kit.css ──────────────► Tailwind v4 (Next, Vite, Storybook)  ─► @kit/ui
        ├── dist/native/preset.cjs ────► tailwind.config.js (NativeWind v4)    ─► @kit/ui-native
        ├── dist/native/global.css ────► metro input (default variables)
        ├── dist/native/themes.js ─────► ThemeProvider → vars() at runtime
        ├── dist/tokens.js ────────────► charts, canvas, email, theme pickers
        └── dist/TOKENS.md ────────────► humans and agents (grep, don't read)
```

## The three layers

| Layer | Lives in | Changes with | Used by |
|---|---|---|---|
| Palette | `palette` | nothing | system layer and roles only |
| System | `themes.<name>.system.{light,dark}` | theme × mode | roles only |
| Roles | `roles.{fill,content,line,chart,shadow}` | mode (through the system layer) | components, screens, products |

A theme can also set `radius` (base px; `sm`/`md`/`lg`/`xl` derive from it), `fonts`, and `overrides.{light,dark}.<role>` for a role that should differ in that theme (an imported shadcn theme puts its surfaces there).

## Web

`kit.css` emits, in order:

1. One block per theme with every role resolved for both modes (`--kit-l-*`, `--kit-d-*`), radius and fonts.
2. A mode mapping (`--kit-brand: var(--kit-l-brand)` or `var(--kit-d-brand)`) declared on `:root`, every `[data-theme]` and the dark selectors. Re-declaring on `[data-theme]` makes a container theme resolve; a variable that references another resolves where it is declared.
3. Density blocks (`[data-density]`, and touch for `pointer: coarse` without an attribute).
4. `@theme inline` mapping roles to Tailwind (`--color-brand`, `--spacing-control-md`, `--text-body-md`, `--radius-md`, `--shadow-overlay`) and the shadcn names (`--color-primary` → `--primary` → `--kit-brand`).

Set theme, mode and density on `<html>` (`ThemeProvider` does): dialogs, menus and toasts render into `<body>` and only see the root. A container `data-theme` / `data-density` is for previews.

## Native

NativeWind compiles `tailwind.config.js` with the token preset: colours are `rgb(var(--kit-<role>) / <alpha-value>)`, sizes `var(--kit-<key>)`. `ThemeProvider` (in `@kit/ui-native`) puts `vars({...themes[theme][mode], ...densities[density]})` on a root `View` and renders the `PortalHost` inside it, so portalled overlays get the same variables. Mode follows `useColorScheme()` from React Native (not NativeWind: components use token variables, never `dark:` classes).

React Native has no inherited text colour: components that own text (`Button`, `Badge`, `Card`, `Alert`) put their text classes on `TextClassContext`, and `Text` / `Icon` read it.

## Checks

| Check | Where | What |
|---|---|---|
| Token build test | `packages/tokens/scripts/build.test.mjs` | references resolve, every pair passes in every theme × mode, density keys match, ≥ 24px targets, 2px grid, outputs complete |
| Theme generator test | `…/theme.test.mjs` | a theme from any of 7 seed colours passes; shadcn imports report real gaps |
| kit-check | `…/check.mjs` (+ tests) | source rules, see AGENTS.md |
| Parity | `scripts/parity.test.mjs` | web and native components, exports, Button variants |
| Story tests | `apps/storybook` | every story renders, play functions, axe |
