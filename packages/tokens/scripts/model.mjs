// Loads kit.tokens.json and resolves every reference into a flat model that the
// build, the checks, the tests and the theme CLI all share.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isHex } from "./color.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const SOURCE = join(here, "..", "tokens", "kit.tokens.json");

export const ROLE_GROUPS = ["fill", "content", "line", "chart", "shadow"];
export const COLOR_GROUPS = ["fill", "content", "line", "chart"];

const REF = /\{([a-z0-9.-]+)\}/gi;

function lookup(path, src, system, trail) {
  const parts = path.split(".");
  if (parts[0] === "system") {
    if (!system) throw new Error(`{${path}} used outside a theme (${trail})`);
    const key = parts.slice(1).join(".");
    if (!(key in system)) throw new Error(`Unknown system variable {${path}} (${trail})`);
    return resolveValue(system[key], src, null, `${trail} -> ${path}`);
  }
  let node = src.palette;
  for (const p of parts) {
    if (node == null || typeof node !== "object" || !(p in node)) {
      throw new Error(`Unknown palette reference {${path}} (${trail})`);
    }
    node = node[p];
  }
  if (typeof node !== "string") throw new Error(`{${path}} is a group, not a colour (${trail})`);
  return node;
}

export function resolveValue(value, src, system, trail = "") {
  if (typeof value !== "string") return value;
  const whole = /^\{([a-z0-9.-]+)\}$/i.exec(value);
  if (whole) return lookup(whole[1], src, system, trail);
  return value.replace(REF, (_, p) => lookup(p, src, system, trail));
}

export function loadSource(path = SOURCE) {
  return JSON.parse(readFileSync(path, "utf8"));
}

export function buildModel(src) {
  const meta = src.meta;
  const themeNames = Object.keys(src.themes);
  if (!themeNames.includes(meta.defaultTheme)) throw new Error(`defaultTheme "${meta.defaultTheme}" is not a theme`);
  const defaultTheme = src.themes[meta.defaultTheme];

  const roleNames = {};
  for (const g of ROLE_GROUPS) roleNames[g] = Object.keys(src.roles[g] ?? {});
  const allRoles = ROLE_GROUPS.flatMap((g) => roleNames[g]);
  const colorRoles = COLOR_GROUPS.flatMap((g) => roleNames[g]);

  const systemKeys = Object.keys(defaultTheme.system.light);

  const themes = {};
  for (const name of themeNames) {
    const t = src.themes[name];
    const fonts = { ...defaultTheme.fonts, ...(t.fonts ?? {}) };
    const radiusBase = t.radius ?? defaultTheme.radius;
    const radius = {};
    for (const [k, delta] of Object.entries(src.radius)) {
      if (k.startsWith("$")) continue;
      radius[k] = Math.max(0, radiusBase + delta);
    }
    const modes = {};
    for (const mode of meta.modes) {
      const system = { ...t.system.light, ...(t.system[mode] ?? {}) };
      for (const k of systemKeys) {
        if (!(k in system)) throw new Error(`Theme "${name}" (${mode}) is missing system variable "${k}"`);
      }
      const roles = {};
      for (const g of ROLE_GROUPS) {
        for (const [role, def] of Object.entries(src.roles[g] ?? {})) {
          const raw = def[mode] ?? def.light;
          if (raw === undefined) throw new Error(`Role "${role}" has no ${mode} value`);
          const override = t.overrides?.[mode]?.[role];
          roles[role] = resolveValue(override ?? raw, src, system, `${name}/${mode}/${role}`);
          if (COLOR_GROUPS.includes(g) && !isHex(roles[role])) {
            throw new Error(`Role "${role}" in ${name}/${mode} resolved to "${roles[role]}", expected a hex colour`);
          }
        }
      }
      const resolvedSystem = Object.fromEntries(
        Object.entries(system).map(([k, v]) => [k, resolveValue(v, src, null, `${name}/${mode}/system.${k}`)]),
      );
      modes[mode] = { roles, system: resolvedSystem };
    }
    // A theme may change the weight of a text style (e.g. lighter labels); size and line height stay global.
    const weights = {};
    for (const [k, style] of Object.entries(src.typography)) {
      if (k.startsWith("$")) continue;
      const w = t.typography?.[k]?.weight;
      if (t.typography?.[k] && Object.keys(t.typography[k]).some((key) => key !== "weight")) {
        throw new Error(`Theme "${name}" typography.${k}: only "weight" can change per theme`);
      }
      weights[k] = w ?? style.weight;
    }
    themes[name] = { label: t.label ?? name, fonts, radius, radiusBase, weights, modes };
  }

  const densityNames = meta.densities;
  const densityKeys = Object.keys(src.density[densityNames[0]]);
  for (const d of densityNames) {
    const keys = Object.keys(src.density[d]);
    const missing = densityKeys.filter((k) => !keys.includes(k));
    const extra = keys.filter((k) => !densityKeys.includes(k));
    if (missing.length || extra.length) {
      throw new Error(`Density "${d}" keys differ (missing: ${missing.join(", ") || "-"}, extra: ${extra.join(", ") || "-"})`);
    }
  }

  const textPairs = src.pairs.text.flatMap(([fg, bgs]) => bgs.map((bg) => [fg, bg]));

  return {
    src,
    prefix: meta.prefix,
    defaultTheme: meta.defaultTheme,
    defaultDensity: meta.defaultDensity,
    modes: meta.modes,
    themeNames,
    themes,
    systemKeys,
    roleNames,
    allRoles,
    colorRoles,
    jobs: Object.fromEntries(ROLE_GROUPS.flatMap((g) => Object.entries(src.roles[g] ?? {}).map(([k, v]) => [k, v.job ?? ""]))),
    pairs: { text: textPairs, textMap: src.pairs.text, exempt: src.pairs.exempt ?? [], nonText: src.pairs.nonText },
    densityNames,
    densityKeys,
    density: src.density,
    size: src.size,
    typography: src.typography,
  };
}

export function loadModel(path = SOURCE) {
  return buildModel(loadSource(path));
}
