import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { BRIDGE, alphaRoles, build, buildNative, buildWebCss, measurePairs } from "./build.mjs";
import { contrast, hexToOklch, oklchToHex, parseCssColor } from "./color.mjs";
import { buildModel, loadModel, loadSource } from "./model.mjs";

const model = loadModel();

test("every theme resolves every role in both modes to a value", () => {
  for (const name of model.themeNames) {
    for (const mode of model.modes) {
      const roles = model.themes[name].modes[mode].roles;
      for (const r of model.allRoles) assert.ok(roles[r], `${name}/${mode}/${r} is empty`);
      for (const r of model.allRoles) assert.doesNotMatch(String(roles[r]), /\{/, `${name}/${mode}/${r} has an unresolved reference`);
    }
  }
});

test("every theme defines the same system variables as the default theme", () => {
  const src = loadSource();
  const keys = Object.keys(src.themes[src.meta.defaultTheme].system.light).sort();
  for (const [name, t] of Object.entries(src.themes)) {
    assert.deepEqual(Object.keys(t.system.light).sort(), keys, `${name} light`);
    for (const k of Object.keys(t.system.dark ?? {})) assert.ok(keys.includes(k), `${name} dark has unknown "${k}"`);
  }
});

test("contrast: every listed pair passes in every theme and mode", () => {
  const fails = measurePairs(model).filter((r) => r.ratio < r.min);
  assert.deepEqual(
    fails.map((f) => `${f.theme}/${f.mode} ${f.fg} on ${f.bg} ${f.ratio.toFixed(2)}`),
    [],
  );
});

test("pairs only name roles that exist", () => {
  for (const [fg, bg] of [...model.pairs.text, ...model.pairs.nonText]) {
    assert.ok(model.allRoles.includes(fg), `unknown role ${fg}`);
    assert.ok(model.allRoles.includes(bg), `unknown role ${bg}`);
  }
});

test("family is readable from the name: content = on-*, line = line-*, fill = neither", () => {
  for (const r of model.roleNames.content) assert.match(r, /^on-/);
  for (const r of model.roleNames.line) assert.match(r, /^line(-|$)/);
  for (const r of model.roleNames.fill) assert.doesNotMatch(r, /^(on-|line)/);
});

test("names are lowercase kebab with one emphasis vocabulary", () => {
  for (const r of model.allRoles) {
    assert.match(r, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.doesNotMatch(r, /-(lite|light|strong|alpha)(-|$)/, `${r} uses a retired emphasis word`);
  }
});

test("action fills have hover and pressed; every on-X pair exists", () => {
  for (const base of ["brand", "negative"]) {
    assert.ok(model.allRoles.includes(`${base}-hover`));
    assert.ok(model.allRoles.includes(`${base}-pressed`));
  }
  for (const r of model.roleNames.content.filter((c) => /^on-(brand|negative|positive|warning|info|inverse)$/.test(c))) {
    const fill = r.replace(/^on-/, "");
    assert.ok(model.roleNames.fill.includes(fill), `${r} has no fill "${fill}"`);
  }
});

test("density sets have the same keys and every control is a >= 24px target (WCAG 2.5.8)", () => {
  for (const d of model.densityNames) {
    for (const k of model.densityKeys.filter((k) => k.startsWith("control") || k === "menu-item")) {
      assert.ok(model.density[d][k] >= 24, `${d}/${k} = ${model.density[d][k]}`);
    }
  }
  for (const k of model.densityKeys.filter((k) => k.startsWith("control"))) {
    assert.ok(model.density.touch[k] >= model.density.comfortable[k], `touch ${k} smaller than comfortable`);
    assert.ok(model.density.comfortable[k] >= model.density.compact[k], `comfortable ${k} smaller than compact`);
  }
  assert.ok(model.density.touch["control-md"] >= 44, "touch control-md is below 44px");
  for (const d of model.densityNames) {
    const x = model.density[d];
    assert.equal(x["switch-travel"], x["switch-w"] - 4 - x["switch-thumb"], `${d}: switch-travel must equal width - 2px border x2 - thumb`);
  }
});

test("sizes sit on the 2px half grid", () => {
  for (const d of model.densityNames) for (const [k, v] of Object.entries(model.density[d])) assert.equal(v % 2, 0, `${d}/${k}=${v}`);
  for (const [k, v] of Object.entries(model.size)) assert.equal(v % 2, 0, `${k}=${v}`);
});

test("web css: themes, modes, density and Tailwind theme are emitted", () => {
  const css = buildWebCss(model);
  for (const name of model.themeNames) assert.match(css, new RegExp(`\\[data-theme="${name}"\\]`));
  assert.match(css, /\.dark, \.dark \[data-theme\], \[data-mode="dark"\]/);
  assert.match(css, /@media \(pointer: coarse\)/);
  assert.match(css, /@theme inline/);
  for (const r of model.colorRoles) assert.match(css, new RegExp(`--color-${r}: var\\(--kit-${r}\\);`));
  for (const k of Object.keys(BRIDGE)) assert.match(css, new RegExp(`--${k}: var\\(--kit-`));
  assert.doesNotMatch(css, /\{[a-z]+\.[a-z0-9]+\}/, "unresolved reference in css");
});

test("web css: the default theme and density blocks come before the others (same specificity as :root)", () => {
  const css = buildWebCss(model);
  const first = (re) => css.search(re);
  for (const n of model.themeNames.filter((x) => x !== model.defaultTheme)) {
    assert.ok(first(/:root, \[data-theme="/) < first(new RegExp(`^\\[data-theme="${n}"\\]`, "m")), `theme ${n} precedes the default`);
  }
  for (const d of model.densityNames.filter((x) => x !== model.defaultDensity.web)) {
    assert.ok(first(/:root, \[data-density="/) < first(new RegExp(`^\\[data-density="${d}"\\]`, "m")), `density ${d} precedes the default`);
  }
});

test("native: every theme/mode carries every colour role; alpha roles use rgba()", () => {
  const n = buildNative(model);
  const alpha = alphaRoles(model);
  assert.ok(alpha.has("overlay-hover") && alpha.has("scrim"));
  for (const name of model.themeNames) {
    for (const mode of model.modes) {
      const vars = n.themeVars[name][mode];
      for (const r of model.colorRoles) {
        const v = vars[`--kit-${r}`];
        assert.ok(v, `${name}/${mode}/${r} missing`);
        if (alpha.has(r)) assert.match(v, /^rgba?\(/);
        else assert.match(v, /^\d+ \d+ \d+$/);
      }
    }
  }
  assert.match(n.presetCjs, /module\.exports/);
  assert.match(n.globalCss, /@tailwind base/);
});

test("build writes every file", () => {
  const dir = mkdtempSync(join(tmpdir(), "kit-tokens-"));
  const files = build({ dist: dir });
  for (const f of Object.keys(files)) assert.ok(readFileSync(join(dir, f), "utf8").length > 100, f);
});

test("a broken reference fails the build with its path", () => {
  const src = structuredClone(loadSource());
  src.roles.fill["surface-1"].light = "{steel.1234}";
  assert.throws(() => buildModel(src), /steel\.1234.*surface-1/);
});

test("a low-contrast theme fails the build", () => {
  const src = structuredClone(loadSource());
  src.themes.coral.system.light["on-accent"] = "{coral.300}";
  assert.throws(() => build({ dist: mkdtempSync(join(tmpdir(), "kit-")), model: buildModel(src) }), /on-brand on brand/);
});

test("colour helpers", () => {
  assert.equal(contrast("#000000", "#ffffff").toFixed(1), "21.0");
  assert.equal(parseCssColor("oklch(1 0 0)"), "#ffffff");
  assert.equal(parseCssColor("hsl(0 0% 0%)"), "#000000");
  assert.equal(parseCssColor("222.2 84% 4.9%"), "#020817");
  const back = oklchToHex(hexToOklch("#7c3aed"));
  assert.equal(back, "#7c3aed");
});
