# Adding a component

1. **Check first.** Does an existing component do it with a prop? Is it a screen pattern (belongs in `packages/examples`) rather than a component?
2. **Web**: `packages/ui/src/components/<name>.tsx`. Radix for behaviour, cva for variants, only role classes. Export from `src/index.ts`.
3. **Native**: `packages/ui-native/src/components/<name>.tsx` with the same exported names and props (`@rn-primitives/*` for behaviour; text through `Text` / `TextClassContext`). If it cannot exist on one platform, add it to `parity.json` with a reason.
4. **Descriptions**: one line in both `registry-descriptions.json` files (the registry build fails without it).
5. **Story**: `apps/storybook/src/stories/components/…` showing every variant, size and state (default, hover, focus, disabled, error), with a play function for behaviour.
6. **Native example**: use it in `packages/examples/src/native/showcase.tsx`, and add a case for it in `apps/expo/e2e/cases.mjs` (`covers: ["<name>"]`). `scripts/coverage.test.mjs` fails when a component has no story or showcase use; `pnpm test:e2e` fails when it has no e2e case.
7. **Run** `pnpm check` and `pnpm test:e2e`, look at it in Storybook in all themes, both modes and all three densities, and in the Expo app.
8. **CHANGELOG.md**: one line.
