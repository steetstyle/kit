# Kit UI

A design-system starter on shadcn/ui: **one token file** drives components for **React** (Next.js, Vite) and **React Native** (Expo), with the same component names and props on both. Bring your own design with one command; contrast, target sizes and naming rules are checked automatically.

```
packages/tokens       tokens/kit.tokens.json → web CSS, NativeWind preset, TS, docs · kit-check · kit-theme
packages/ui           27 web components (Radix + Tailwind v4)            → shadcn registry
packages/ui-native    24 native components (NativeWind + rn-primitives)  → shadcn registry
packages/examples     example screens shared by every app
apps/next  apps/vite  apps/expo  apps/storybook
```

| Electric · light | Coral · dark | Volt · compact |
|---|---|---|
| ![](docs/screenshots/web-electric-light.png) | ![](docs/screenshots/web-coral-dark.png) | ![](docs/screenshots/web-volt-compact.png) |

## Start

Requirements: Node 20.19+, pnpm 10, and for native the Expo tooling (Xcode / Android Studio or Expo Go).

```bash
pnpm install          # also builds the tokens (postinstall)
pnpm dev:next         # http://localhost:3000
pnpm dev:vite         # http://localhost:5173
pnpm dev:expo         # press i / a / w
pnpm storybook        # http://localhost:6006
```

Version pins reflect the time the starter was written. After the first install run `pnpm --filter @kit/app-expo exec expo install --fix` so the Expo packages match your SDK, and `pnpm outdated -r` for the rest.

## Bring your design in

```bash
pnpm theme add acme --accent "#e11d48" --default     # from one brand colour
pnpm theme import-shadcn acme ./acme.css --default   # from a shadcn theme (ui.shadcn.com/themes or any shadcn theme generator)
pnpm tokens
```

Both commands measure every text and line pair in light and dark mode and refuse a theme that fails WCAG 2.2. Details and the JSON route: [docs/theming.md](docs/theming.md).

## Use the components

Web:

```tsx
import { Button, Field, Input } from "@kit/ui";

<Field label="E-posta" error={error}>
  <Input type="email" />
</Field>
<Button variant="primary" size="md" loading={saving}>Kaydet</Button>
```

Native:

```tsx
import { Button, Field, Input, Text } from "@kit/ui-native";

<Field label="E-posta" error={error}>
  <Input keyboardType="email-address" />
</Field>
<Button variant="primary" size="md" loading={saving}><Text>Kaydet</Text></Button>
```

Classes are the same on both platforms: `bg-surface-1`, `text-on-surface`, `border-line`, `h-control-md`, `p-inset-card`, `text-body-md`, `rounded-md`, `shadow-overlay`. Rules: [packages/tokens/AGENTS.md](packages/tokens/AGENTS.md); every value: `packages/tokens/dist/TOKENS.md`.

## Themes, modes, density

| | Web | Native |
|---|---|---|
| Theme | `data-theme` on `<html>` | `ThemeProvider` → `vars()` |
| Light / dark | `.dark` or `data-mode` on `<html>` | NativeWind `useColorScheme()` |
| Density | `data-density="compact \| comfortable \| touch"`; touch on coarse pointers | `ThemeProvider defaultDensity` (default touch) |
| API | `useTheme()` from `@kit/ui` | `useTheme()` from `@kit/ui-native` |

## Use it in another project

- **Inside this monorepo**: depend on `@kit/ui` / `@kit/ui-native` (`workspace:*`).
- **Anywhere else**: install `@kit/tokens`, import `@kit/tokens/kit.css` after `tailwindcss` (web) or add the preset + global.css (native), then copy components with shadcn:

  ```bash
  pnpm registry   # builds packages/ui/registry and packages/ui-native/registry; host the r/ folders
  npx shadcn@latest add https://your-host/r/button.json
  ```

  `CATALOG.md` in each registry lists every item.
- Agents in a product read `node_modules/@kit/tokens/AGENTS.md` and run `npx kit-check src`.

## Checks

| Command | What |
|---|---|
| `pnpm check` | tokens build (fails on a contrast gap), unit tests (tokens, kit-check, theme generator, parity, utils), kit-check on every package and app, typecheck |
| `pnpm verify` | `check` + registries + app builds + story tests (Chromium, axe) |

CI runs the same: `.github/workflows/ci.yml` or `.gitlab-ci.yml`.

## Docs

- [docs/architecture.md](docs/architecture.md): token layers, how web and native apply them, what is checked
- [docs/theming.md](docs/theming.md): bringing a design in
- [docs/adding-a-component.md](docs/adding-a-component.md): checklist
- [AGENTS.md](AGENTS.md): rules for this repo; [packages/tokens/AGENTS.md](packages/tokens/AGENTS.md): rules for products

## License

[MIT](LICENSE). Kit UI builds on shadcn/ui and other open-source work; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Kit UI is an independent project, not affiliated with or endorsed by another company. "Reading" is a trademark of its owner; the `reading` theme and the assistant examples only study the layout of the reference app and use none of its logos, fonts or assets.
