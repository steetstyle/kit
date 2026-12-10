import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { measurePairs } from "./build.mjs";
import { contrast } from "./color.mjs";
import { buildModel, loadSource } from "./model.mjs";
import { STEPS, addThemeFromColor, addThemeFromFigma, addThemeFromShadcn, figmaNameCandidates, generateRamp, parseFigmaVariables, parseShadcnCss } from "./theme.mjs";

const fixture = (f) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");
const failsFor = (src, name) => measurePairs(buildModel(src)).filter((r) => r.theme === name && r.ratio < r.min);

test("a ramp has 11 steps, gets darker step by step and keeps the exact seed", () => {
  const ramp = generateRamp("#e31c79");
  assert.deepEqual(Object.keys(ramp), STEPS);
  assert.ok(Object.values(ramp).includes("#e31c79"));
  const lums = STEPS.map((s) => contrast(ramp[s], "#000000"));
  for (let i = 1; i < lums.length; i++) assert.ok(lums[i] < lums[i - 1], `step ${STEPS[i]} is not darker`);
});

for (const [seed, label] of [["#e31c79", "pink"], ["#97d700", "lime (dark text)"], ["#003057", "navy"], ["#0f766e", "teal"], ["#f59e0b", "amber (dark text)"], ["#6366f1", "indigo"], ["#18181b", "near black"]]) {
  test(`theme from ${label} ${seed} passes every contrast pair`, () => {
    const src = addThemeFromColor(structuredClone(loadSource()), "brandx", seed);
    assert.deepEqual(failsFor(src, "brandx").map((f) => `${f.mode} ${f.fg}/${f.bg} ${f.ratio.toFixed(2)}`), []);
    const roles = buildModel(src).themes.brandx.modes.light.roles;
    const exact = roles.brand === seed || roles["brand-mark"] === seed;
    assert.ok(exact, "the exact seed survives as the brand fill or the brand mark");
  });
}

test("a bright seed gets dark text on the brand fill", () => {
  const src = addThemeFromColor(structuredClone(loadSource()), "lime", "#97d700");
  assert.equal(src.themes.lime.system.light["on-accent"], src.roles.content["on-surface"].light);
});

test("shadcn css parsing reads :root and .dark", () => {
  const v = parseShadcnCss(fixture("shadcn-stock.css"));
  assert.equal(v.light.primary, "oklch(0.205 0 0)");
  assert.equal(v.dark.border, "oklch(1 0 0 / 10%)");
});

test("importing a well-made shadcn theme passes", () => {
  const src = addThemeFromShadcn(structuredClone(loadSource()), "rose", fixture("shadcn-rose.css"));
  const t = src.themes.rose;
  assert.equal(t.radius, 8);
  assert.ok(t.overrides.light["surface-1"]);
  assert.deepEqual(failsFor(src, "rose").map((f) => `${f.mode} ${f.fg}/${f.bg} ${f.ratio.toFixed(2)}`), []);
});

test("importing stock shadcn reports its real contrast gaps instead of hiding them", () => {
  const src = addThemeFromShadcn(structuredClone(loadSource()), "stock", fixture("shadcn-stock.css"));
  const fails = failsFor(src, "stock").map((f) => `${f.mode} ${f.fg}/${f.bg}`);
  assert.ok(fails.includes("light line-focus/surface-1"), fails.join(", "));
});

test("bad names are refused", () => {
  assert.throws(() => addThemeFromColor(loadSource(), "My Theme", "#ff0000"), /kebab/);
});

// ---- Figma ----------------------------------------------------------------------

test("figma variable names map to known names, most specific first", () => {
  assert.deepEqual(figmaNameCandidates("Text/Muted foreground"), ["text-muted-foreground", "muted-foreground"]);
});

test("figma REST variables: modes, aliases across collections, radius and fonts", () => {
  const json = JSON.parse(readFileSync(new URL("../themes/reading.figma.json", import.meta.url), "utf8"));
  const src = addThemeFromFigma(structuredClone(loadSource()), "figmarest", json);
  const t = src.themes.figmarest;
  assert.equal(t.overrides.light["surface-2"], "#f0ece0", "alias to the palette collection resolves");
  assert.equal(t.overrides.dark["surface-2"], "#2b2a27", "dark mode value");
  assert.equal(t.overrides.light["on-surface"], "#1a1a18", "shadcn name foreground → on-surface");
  assert.equal(t.overrides.light["neutral-subtle"], "#e5e0d6", "role names are taken as is");
  assert.equal(t.radius, 12);
  assert.match(t.fonts.sans, /ui-serif/);
  assert.deepEqual(failsFor(src, "figmarest").map((f) => `${f.mode} ${f.fg}/${f.bg}`), []);
});

test("figma DTCG export: one file per mode, aliases, colour objects and rem dimensions", () => {
  const json = { light: JSON.parse(fixture("figma-dtcg-light.json")), dark: JSON.parse(fixture("figma-dtcg-dark.json")) };
  const vars = parseFigmaVariables(json, new Set(["primary", "primary-foreground", "background", "foreground", "border", "radius"]));
  assert.equal(vars.light.primary, "#E11D48");
  assert.equal(vars.light.background, "#fffaf5");
  assert.equal(vars.light.radius, 8);
  assert.equal(vars.dark.border, "#44403c");
  assert.equal(vars.light["spacing-4"], undefined, "unknown tokens are ignored");
  const src = addThemeFromFigma(structuredClone(loadSource()), "figmadtcg", json);
  assert.equal(src.themes.figmadtcg.overrides.light["surface-1"], "#fffaf5");
  assert.equal(src.themes.figmadtcg.radius, 8);
});

test("figma import fails clearly when nothing matches", () => {
  assert.throws(() => addThemeFromFigma(structuredClone(loadSource()), "nothing", { color: { "brand-500": { $type: "color", $value: "#123456" } } }), /No Figma variable matched/);
});
