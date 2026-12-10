#!/usr/bin/env node
// kit-theme: bring a design into the tokens.
//
//   kit-theme list
//   kit-theme add <name> --accent "#e11d48" [--radius 8] [--label "Rose"] [--default]
//   kit-theme import-shadcn <name> <theme.css> [--label "…"] [--default] [--force]
//   kit-theme import-figma <name> <variables.json> [dark.json] [--label "…"] [--default] [--force]
//     (Figma REST /variables/local response, or W3C design tokens exported from Figma; one file per mode or { light, dark })
//   kit-theme remove <name>
//
// Every command re-measures contrast for all themes and refuses to write a theme
// that fails (pass --force to write it anyway and fix the listed pairs by hand).
import { readFileSync, writeFileSync } from "node:fs";
import { measurePairs } from "../scripts/build.mjs";
import { buildModel, loadSource, SOURCE } from "../scripts/model.mjs";
import { addThemeFromColor, addThemeFromFigma, addThemeFromShadcn } from "../scripts/theme.mjs";

const argv = process.argv.slice(2);
const opt = (name) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : undefined;
};
const has = (name) => argv.includes(`--${name}`);
const positional = argv.filter((a, i) => !a.startsWith("--") && !(argv[i - 1] ?? "").match(/^--(accent|radius|label|tokens)$/));
const [cmd, name, file, file2] = positional;
const tokensPath = opt("tokens") ?? SOURCE;

function save(src) {
  let model;
  try {
    model = buildModel(src);
  } catch (e) {
    console.error(`Theme not written: ${e.message}`);
    process.exit(1);
  }
  const fails = measurePairs(model).filter((r) => r.ratio < r.min && r.theme === name);
  if (fails.length) {
    console.error(`Contrast failures in "${name}":`);
    for (const f of fails) console.error(`  ${f.mode}: ${f.fg} on ${f.bg} = ${f.ratio.toFixed(2)} (needs ${f.min})`);
    if (!has("force")) {
      console.error("\nNot written. Fix the colours, or pass --force and fix the pairs in kit.tokens.json (themes.<name>.overrides / system).");
      process.exit(1);
    }
  }
  if (has("default")) src.meta.defaultTheme = name;
  writeFileSync(tokensPath, `${JSON.stringify(src, null, 2)}\n`);
  console.log(`Theme "${name}" written to ${tokensPath}. Run "pnpm tokens" to rebuild.`);
  const sys = src.themes[name].system;
  console.log(`  light accent ${sys.light.accent}, text ${sys.light["accent-text"]}, line ${sys.light["accent-line"]}, on-accent ${sys.light["on-accent"]}`);
}

const src = loadSource(tokensPath);
switch (cmd) {
  case "list":
    for (const [n, t] of Object.entries(src.themes)) console.log(`${n === src.meta.defaultTheme ? "*" : " "} ${n.padEnd(16)} ${t.label ?? ""}`);
    break;
  case "add": {
    const accent = opt("accent");
    if (!name || !accent) throw new Error('Usage: kit-theme add <name> --accent "#hex"');
    addThemeFromColor(src, name, accent, { radius: opt("radius") ? Number(opt("radius")) : undefined, label: opt("label") });
    save(src);
    break;
  }
  case "import-shadcn": {
    if (!name || !file) throw new Error("Usage: kit-theme import-shadcn <name> <theme.css>");
    addThemeFromShadcn(src, name, readFileSync(file, "utf8"), { label: opt("label") });
    save(src);
    break;
  }
  case "import-figma": {
    if (!name || !file) throw new Error("Usage: kit-theme import-figma <name> <variables.json> [dark.json]");
    const first = JSON.parse(readFileSync(file, "utf8"));
    const json = file2 ? { light: first, dark: JSON.parse(readFileSync(file2, "utf8")) } : first;
    addThemeFromFigma(src, name, json, { label: opt("label") });
    save(src);
    break;
  }
  case "remove": {
    if (name === src.meta.defaultTheme) throw new Error("Cannot remove the default theme; pick another with --default first.");
    delete src.themes[name];
    delete src.palette[`${name}-brand`];
    writeFileSync(tokensPath, `${JSON.stringify(src, null, 2)}\n`);
    console.log(`Theme "${name}" removed.`);
    break;
  }
  default:
    console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").slice(1, 13).map((l) => l.replace(/^\/\/ ?/, "")).join("\n"));
}
