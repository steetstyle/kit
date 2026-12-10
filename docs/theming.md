# Bringing a design in

Every visual decision lives in `packages/tokens/tokens/kit.tokens.json`. Pick the route that matches what the design team hands over; all three end in the same file and the same contrast check.

## 1. One brand colour

```bash
pnpm theme add acme --accent "#e11d48" --radius 8 --label "Acme"
pnpm tokens
```

`kit-theme add` builds an 11-step OKLCH ramp around the colour (the exact colour is kept), then picks every system value by measurement:

- **brand fill**: the colour itself if white or near-black text reaches 4.5:1 on it; otherwise the nearest step that does (the exact colour stays the brand mark, where no text sits on it). The tool says so in `$notes`.
- **hover / pressed**: the next two steps that keep the text at 4.5:1.
- **brand text and links**: the first step that reaches 4.5:1 on the page surfaces, separately for light and dark.
- **lines, marks, focus**: the first step that reaches 3:1 on the page and on the neutral track.

Add `--default` to make it the default theme.

## 2. A shadcn theme

Copy the CSS from ui.shadcn.com/themes or a shadcn theme generator (`:root { --primary: …; } .dark { … }`; hex, `hsl()`, bare `h s% l%` and `oklch()` all work) into a file, then:

```bash
pnpm theme import-shadcn acme ./acme-theme.css
```

`--primary` drives the ramp; `--primary-foreground`, `--ring`, `--radius`, `--font-*` are taken as given when they pass; `--background`, `--foreground`, `--muted*`, `--secondary`, `--accent`, `--destructive`, `--border`, `--input`, `--sidebar` and `--chart-*` become `overrides` of the matching roles. If a pair fails (stock shadcn's focus ring is 2.6:1 on white), the theme is **not written** and the failing pairs are listed; fix the colours, or pass `--force` and fix them in the JSON.

## 3. Figma variables

Export the variables from Figma and import them as a theme:

```bash
# REST API: GET https://api.figma.com/v1/files/<file key>/variables/local (header X-Figma-Token)
pnpm theme import-figma acme ./acme.variables.json --label "Acme"
# or Figma's design-token (DTCG) export, one file per mode
pnpm theme import-figma acme ./light.tokens.json ./dark.tokens.json
```

- Modes whose name contains "dark" (or "night", "koyu") become dark; the others light. Aliases are resolved, across collections.
- A variable is used when its name (any trailing part of the path, lower-cased, spaces as dashes) is a shadcn name (`primary`, `primary-foreground`, `background`, `muted-foreground`, `border`, `ring`, `radius`, `font-sans` …) or a Kit role (`surface-2`, `on-surface-subtle`, `on-surface-brand` …). "Text/Muted foreground" → `muted-foreground`; "Surface/Surface 2" → `surface-2`. Other variables are ignored.
- The same contrast check runs: a failing pair is reported and the theme is not written.

`packages/tokens/themes/reading.figma.json` is a worked example in the REST format: `pnpm theme import-figma reading-figma packages/tokens/themes/reading.figma.json --label "Reading (Figma)"` imports a warm cream / clay theme from it. The shipped "reading" theme was later edited by hand to match the reference assistant UI (neutral surfaces, measured in the browser); see its `$notes`.

## 4. Edit the JSON (a brand book)

- Add raw colours under `palette`.
- Add a theme under `themes` with `system.light` (every key of the default theme) and optional `system.dark` overrides.
- Change what a role is under `roles` (affects every theme), or for one theme under `themes.<name>.overrides.<mode>.<role>`.
- `radius` (px) and `fonts` per theme; `density` for sizes; `typography` for text styles.

`pnpm tokens` rebuilds and fails with the exact pair if contrast drops below WCAG 2.2.

## Switching at runtime

```tsx
// web
const { setTheme, setMode, setDensity } = useTheme(); // from @kit/ui
// native
const { setTheme, setMode, setDensity } = useTheme(); // from @kit/ui-native
```

Fonts: web loads them in the app (e.g. `next/font`, `@fontsource/*`) and the theme's `fonts.sans` names them. Native needs the font files loaded with `expo-font` and the family names added to `fontFamily` in the app's `tailwind.config.js`.
