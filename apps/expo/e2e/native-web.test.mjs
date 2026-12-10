// End-to-end checks of the native components, run in Chromium against the Expo web build (react-native-web).
//   pnpm --filter @kit/app-expo test:e2e          builds the bundle first (about a minute)
//   E2E_DIST=<dir> pnpm --filter @kit/app-expo test:e2e   reuses an existing `expo export --platform web` output
// 1. Theme matrix: every theme × mode × density is applied through the UI and checked against the token values.
// 2. Behaviour cases (cases.mjs): one per component behaviour, in light and in dark.
// 3. Coverage: every native component file is proved by at least one case.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { densities, themes } from "@kit/tokens/native/themes";
import { tokens } from "@kit/tokens";
import { start } from "./harness.mjs";
import { cases, exempt } from "./cases.mjs";

const axeSource = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");
const rgb = (triplet) => `rgb(${triplet.trim().split(/\s+/).join(", ")})`;
const MODES = { light: "Açık", dark: "Koyu" };

let app;
before(async () => { app = await start(); });
after(async () => { await app?.close(); });

describe("theme matrix", () => {
  for (const theme of Object.keys(themes)) {
    for (const mode of ["light", "dark"]) {
      for (const density of Object.keys(densities)) {
        test(`${theme} / ${mode} / ${density}`, async () => {
          const { page, errors, close } = await app.open();
          try {
            await page.getByRole("button", { name: tokens.themes[theme].label, exact: true }).click();
            await page.getByRole("button", { name: MODES[mode], exact: true }).click();
            await page.getByRole("button", { name: density, exact: true }).click();
            await page.waitForTimeout(300);
            const vars = themes[theme][mode];

            // Token variables reach the screen.
            const style = await page.evaluate(() => {
              const root = document.querySelector('[class*="bg-surface-2"]');
              const brand = [...document.querySelectorAll('[role="button"]')].find((b) => b.textContent.trim() === "Kaydet");
              const md = [...document.querySelectorAll('[role="button"]')].find((b) => b.textContent.trim() === "Kaydet");
              return { surface: getComputedStyle(root).backgroundColor, brand: getComputedStyle(brand).backgroundColor, height: md.getBoundingClientRect().height };
            });
            assert.equal(style.surface, rgb(vars["--kit-surface-2"]), "surface-2");
            assert.equal(style.brand, rgb(vars["--kit-brand"]), "brand");
            assert.equal(style.height, Number.parseFloat(densities[density]["--kit-control-md"]), "md control height follows the density");

            // Charts use the theme's chart colours.
            await page.getByText("Grafikler", { exact: true }).first().scrollIntoViewIfNeeded();
            const fills = await page.evaluate(() => [...document.querySelectorAll("svg rect")].map((r) => r.getAttribute("fill")).filter(Boolean));
            assert.ok(fills.includes(rgb(vars["--kit-chart-1"]).replace(/, /g, ",")), `bars use chart-1 (${fills.slice(0, 3)})`);
            assert.ok(fills.includes(rgb(vars["--kit-chart-2"]).replace(/, /g, ",")), "bars use chart-2");

            // No text falls back to the browser's default black in dark mode.
            if (mode === "dark") {
              const black = await page.evaluate(() =>
                [...document.querySelectorAll("body *")]
                  .filter((e) => !e.closest("svg, head, script, style, noscript") && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
                  .filter((e) => getComputedStyle(e).color === "rgb(0, 0, 0)")
                  .map((e) => e.textContent.trim().slice(0, 30)),
              );
              assert.deepEqual(black, [], "unthemed (black) text in dark mode");
            }

            // Text contrast (WCAG AA) as the browser renders it.
            await page.addScriptTag({ content: axeSource });
            const violations = await page.evaluate(async () => (await window.axe.run(document.body, { runOnly: ["color-contrast"] })).violations.flatMap((v) => v.nodes.map((n) => `${n.html.slice(0, 80)} — ${n.any[0]?.message}`)));
            assert.deepEqual(violations, [], "color-contrast violations");

            assert.deepEqual(errors, [], "console errors or warnings");
          } finally {
            await close();
          }
        });
      }
    }
  }
});

for (const scheme of ["light", "dark"]) {
  describe(`behaviour (system scheme: ${scheme})`, () => {
    for (const c of cases) {
      test(c.id, async () => {
        const { page, errors, close } = await app.open({ colorScheme: scheme });
        try {
          await c.run({ page });
          assert.deepEqual(errors, [], "console errors or warnings");
        } finally {
          await close();
        }
      });
    }
  });
}

test("every native component is covered by an e2e case", () => {
  const files = readdirSync(new URL("../../../packages/ui-native/src/components", import.meta.url)).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(".tsx", ""));
  const covered = new Set(cases.flatMap((c) => c.covers));
  assert.deepEqual(files.filter((f) => !covered.has(f) && !(f in exempt)), [], "components with no e2e case (add one, or exempt with a reason in cases.mjs)");
  assert.deepEqual([...covered].filter((c) => !files.includes(c)), [], "cases that cover a component that does not exist");
  for (const [name, reason] of Object.entries(exempt)) assert.ok(reason.length > 10, `exempt ${name} needs a reason`);
});
