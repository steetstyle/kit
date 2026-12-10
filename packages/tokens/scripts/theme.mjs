// Theme generation: bring a design into the token model.
//   fromColor(): one brand colour -> an 11-step palette + a contrast-checked system layer
//   fromShadcnCss(): a shadcn theme (ui.shadcn.com/themes, theme generators …) -> a theme with overrides
import { contrast, hexToOklch, oklchToHex, parseCssColor } from "./color.mjs";
import { resolveValue } from "./model.mjs";

export const STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
// Lightness and relative chroma per step, close to Tailwind v4's OKLCH palettes.
const L = [0.971, 0.936, 0.885, 0.808, 0.711, 0.637, 0.556, 0.488, 0.424, 0.38, 0.284];
const C = [0.13, 0.3, 0.52, 0.78, 0.94, 1, 0.98, 0.88, 0.76, 0.64, 0.46];

/** An 11-step ramp whose nearest step is the exact seed colour. */
export function generateRamp(seedHex) {
  const seed = hexToOklch(seedHex);
  const peak = Math.max(seed.c / C[nearestStep(seed.l)], 0.02);
  const ramp = {};
  STEPS.forEach((s, i) => {
    ramp[s] = oklchToHex({ l: L[i], c: seed.c < 0.02 ? seed.c : peak * C[i], h: seed.h });
  });
  ramp[STEPS[nearestStep(seed.l)]] = seedHex.toLowerCase();
  return ramp;
}

function nearestStep(l) {
  let best = 0;
  L.forEach((v, i) => {
    if (Math.abs(v - l) < Math.abs(L[best] - l)) best = i;
  });
  return best;
}

const WHITE = "#ffffff";
// Fallback context; addThemeFromColor reads the real surfaces, track and ink from the token file.
const DEFAULT_CTX = { ink: "#0a0e16", inkRef: "{steel.950}", surface: { light: ["#ffffff", "#f3f7fe"], dark: ["#0a0e16", "#191e27"] }, track: { light: "#d6dde9", dark: "#2a313d" } };

/** Surfaces, track and the darkest text colour as the token file defines them. */
export function contextFrom(src) {
  const fill = src.roles.fill;
  const res = (role, mode) => resolveValue(fill[role][mode], src, null, `context/${role}`);
  const inkRef = src.roles.content["on-surface"].light;
  return {
    ink: resolveValue(inkRef, src, null, "context/ink"),
    inkRef,
    surface: { light: [res("surface-1", "light"), res("surface-2", "light")], dark: [res("surface-1", "dark"), res("surface-2", "dark")] },
    track: { light: res("neutral-mark", "light"), dark: res("neutral-mark", "dark") },
  };
}

/** Add or replace a theme generated from one colour. Mutates and returns src. */
export function addThemeFromColor(src, name, accent, { radius, label } = {}) {
  assertName(name);
  const hex = parseCssColor(accent);
  const hue = `${name}-brand`;
  const ramp = generateRamp(hex);
  const seedStep = STEPS.find((s) => ramp[s] === hex);
  const { notes, ...system } = deriveSystem(hue, ramp, seedStep, contextFrom(src));
  src.palette[hue] = ramp;
  src.themes[name] = {
    label: label ?? name,
    radius: radius ?? src.themes[src.meta.defaultTheme].radius,
    system,
  };
  if (notes.length) src.themes[name].$notes = notes;
  return src;
}

/** System layer for one hue, every choice measured. seedStep is the step that holds the exact brand colour. */
export function deriveSystem(hue, ramp, seedStep, ctx = DEFAULT_CTX) {
  const INK = ctx.ink;
  const SURFACE = ctx.surface;
  const TRACK = ctx.track;
  const ref = (s) => `{${hue}.${s}}`;
  const seedIndex = STEPS.indexOf(seedStep);
  const idx = (i) => STEPS[Math.max(0, Math.min(STEPS.length - 1, i))];
  const passText = (bgs) => (c) => bgs.every((bg) => contrast(c, bg) >= 4.5);
  const passMark = (bgs) => (c) => bgs.every((bg) => contrast(c, bg) >= 3);
  const pickFrom = (start, dir, test) => {
    for (let i = start; i >= 0 && i < STEPS.length; i += dir) if (test(ramp[STEPS[i]])) return STEPS[i];
    return null;
  };
  const notes = [];

  // Brand fill: the seed if white or ink text reaches 4.5:1 on it, otherwise the nearest step that does
  // (the seed stays the brand mark, where no text sits on it).
  const textOn = (hex) => (contrast(WHITE, hex) >= 4.5 ? WHITE : contrast(INK, hex) >= 4.5 ? INK : null);
  let s0 = seedIndex;
  if (!textOn(ramp[STEPS[s0]])) {
    const down = STEPS.findIndex((s, i) => i > seedIndex && contrast(WHITE, ramp[s]) >= 4.5);
    const upCandidates = STEPS.map((s, i) => i).filter((i) => i < seedIndex && contrast(INK, ramp[STEPS[i]]) >= 4.5);
    const up = upCandidates.length ? upCandidates[upCandidates.length - 1] : -1;
    if (down < 0 && up < 0) throw new Error(`No step of ${ramp[seedStep]} carries 4.5:1 text; pick another brand colour.`);
    s0 = down >= 0 && (up < 0 || down - seedIndex <= seedIndex - up) ? down : up;
    notes.push(`${ramp[seedStep]} carries no 4.5:1 text, so buttons use step ${STEPS[s0]} (${ramp[STEPS[s0]]}); the exact colour stays the brand mark.`);
  }
  const onHex = textOn(ramp[STEPS[s0]]);
  const whiteText = onHex === WHITE;
  const statesOk = (list) => list.every((s) => contrast(onHex, ramp[s]) >= 4.5);
  const darker = [idx(s0 + 1), idx(s0 + 2)];
  const lighter = [idx(s0 - 1), idx(s0 - 2)];
  const [hover, pressed] = statesOk(darker) ? darker : statesOk(lighter) ? lighter : darker;

  const textL = pickFrom(s0, +1, passText(SURFACE.light)) ?? "950";
  const lineL = pickFrom(Math.min(s0, seedIndex), +1, passMark([SURFACE.light[0], TRACK.light])) ?? textL;
  const seedIsMarkL = passMark([SURFACE.light[0], TRACK.light])(ramp[seedStep]);
  const textD = pickFrom(Math.min(s0, 5), -1, passText(SURFACE.dark)) ?? "50";
  const lineD = pickFrom(Math.min(s0, 6), -1, passMark([SURFACE.dark[0], TRACK.dark])) ?? textD;
  return {
    notes,
    light: {
      accent: ref(STEPS[s0]),
      "accent-hover": ref(hover),
      "accent-pressed": ref(pressed),
      "on-accent": whiteText ? "{white}" : ctx.inkRef,
      "accent-subtle": ref("100"),
      "accent-text": ref(textL),
      "accent-text-hover": ref(idx(STEPS.indexOf(textL) + 1)),
      "accent-line": ref(lineL),
      "accent-mark": ref(seedIsMarkL ? seedStep : lineL),
      "accent-overlay-hover": whiteText ? "{glow.a08}" : "{ink.a04}",
      "accent-overlay-pressed": whiteText ? "{glow.a12}" : "{ink.a12}",
      focus: ref(lineL),
    },
    dark: {
      "accent-subtle": ref("950"),
      "accent-text": ref(textD),
      "accent-text-hover": ref(idx(STEPS.indexOf(textD) - 1)),
      "accent-line": ref(lineD),
      "accent-mark": ref(lineD),
      focus: ref(lineD),
    },
  };
}

// ---- shadcn import ------------------------------------------------------------

const SHADCN_TO_ROLE = {
  background: "surface-1",
  foreground: "on-surface",
  muted: "surface-3",
  "muted-foreground": "on-surface-subtlest",
  secondary: "neutral-subtle",
  accent: "selected",
  destructive: "negative",
  border: "line",
  input: "line-input",
  sidebar: "surface-2",
  "chart-1": "chart-1",
  "chart-2": "chart-2",
  "chart-3": "chart-3",
  "chart-4": "chart-4",
  "chart-5": "chart-5",
};

/** Parse the custom properties of the :root and .dark blocks of a shadcn theme. */
export function parseShadcnCss(css) {
  const blocks = { light: {}, dark: {} };
  const re = /(:root|\.dark)\s*\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const target = m[1] === ":root" ? blocks.light : blocks.dark;
    for (const decl of m[2].split(";")) {
      const d = /^\s*--([a-z0-9-]+)\s*:\s*(.+?)\s*$/i.exec(decl);
      if (d) target[d[1]] = d[2];
    }
  }
  if (!Object.keys(blocks.light).length) throw new Error("No :root { --… } block found; paste the CSS of a shadcn theme.");
  return blocks;
}

/** Add a theme from a shadcn theme CSS. Primary drives the generated ramp; surfaces, lines and charts become overrides. */
export function addThemeFromShadcn(src, name, css, { label } = {}) {
  return addThemeFromVars(src, name, parseShadcnCss(css), { label });
}

/** Every role name of the token file (surface-1, on-surface, line …); design tools may name variables after them. */
export function roleNames(src) {
  return Object.values(src.roles).flatMap((group) => Object.keys(group).filter((k) => !k.startsWith("$")));
}

/**
 * Add a theme from named values per mode: { light: { primary: "#…", background: "#…", "surface-2": "#…" }, dark: {…} }.
 * shadcn names map to roles (SHADCN_TO_ROLE); names that are already roles override that role directly.
 */
export function addThemeFromVars(src, name, vars, { label } = {}) {
  assertName(name);
  vars.dark ??= {};
  const primary = vars.light.primary ? parseCssColor(vars.light.primary) : vars.light.brand ? parseCssColor(vars.light.brand) : null;
  if (!primary) throw new Error("The theme has no primary (or brand) colour.");
  addThemeFromColor(src, name, primary, { label });
  const theme = src.themes[name];
  const sys = theme.system;
  const notes = (theme.$notes ??= []);
  // Take the theme's own button colours only where its text reaches 4.5:1; otherwise keep the measured ones.
  const takeAccent = (mode, fillCss, textCss) => {
    if (!fillCss || !textCss) return;
    const fill = parseCssColor(fillCss);
    const text = parseCssColor(textCss);
    const step = contrast(text, "#ffffff") > contrast(text, "#000000") ? -0.05 : 0.05;
    const hover = shiftLightness(fill, step);
    const pressed = shiftLightness(fill, step * 2);
    if ([fill, hover, pressed].every((f) => contrast(text, f) >= 4.5)) {
      Object.assign(sys[mode], { accent: fill, "accent-hover": hover, "accent-pressed": pressed, "on-accent": text });
    } else {
      notes.push(`${mode}: --primary ${fill} with --primary-foreground ${text} is ${contrast(text, fill).toFixed(2)}:1, below 4.5; kept the generated button colours.`);
    }
  };
  takeAccent("light", vars.light.primary, vars.light["primary-foreground"]);
  takeAccent("dark", vars.dark.primary ?? vars.light.primary, vars.dark["primary-foreground"] ?? vars.light["primary-foreground"]);
  if (vars.light.ring) sys.light.focus = parseCssColor(vars.light.ring);
  if (vars.dark.ring) sys.dark.focus = parseCssColor(vars.dark.ring);

  const roles = new Set(roleNames(src));
  theme.overrides = { light: {}, dark: {} };
  for (const mode of ["light", "dark"]) {
    for (const [key, v] of Object.entries(vars[mode])) {
      const role = SHADCN_TO_ROLE[key] ?? (roles.has(key) ? key : null);
      if (!role) continue;
      try {
        theme.overrides[mode][role] = parseCssColor(v);
      } catch {
        /* skip values that are not colours (var() chains etc.) */
      }
    }
  }
  const r = vars.light.radius;
  if (r !== undefined) {
    const px = typeof r === "number" ? r : /rem$/.test(r) ? parseFloat(r) * 16 : parseFloat(r);
    if (Number.isFinite(px)) theme.radius = Math.round(px / 2) * 2;
  }
  const fonts = {};
  for (const [k, key] of [["font-sans", "sans"], ["font-serif", "heading"], ["font-heading", "heading"], ["font-mono", "mono"]]) {
    if (vars.light[k]) fonts[key] = vars.light[k];
  }
  if (Object.keys(fonts).length) theme.fonts = { ...src.themes[src.meta.defaultTheme].fonts, ...fonts };
  return src;
}

// ---- Figma import ---------------------------------------------------------------

const hex2 = (n) => Math.round(Math.min(1, Math.max(0, n)) * 255).toString(16).padStart(2, "0");
const figmaColor = ({ r, g, b, a = 1 }) => `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(a) : ""}`;
const modeOf = (modeName) => (/dark|night|koyu/i.test(modeName) ? "dark" : "light");

/**
 * The names a Figma variable may stand for, most specific first: "Color/Muted foreground" → "color-muted-foreground",
 * "muted-foreground", "foreground". The importer takes the first one it knows.
 */
export function figmaNameCandidates(name) {
  const parts = name.split("/").map((p) => p.trim().toLowerCase().replace(/[\s_.]+/g, "-")).filter(Boolean);
  const out = [];
  for (let i = 0; i < parts.length; i++) out.push(parts.slice(i).join("-"));
  return out;
}

/**
 * Read Figma variables into { light: {…}, dark: {…} }. Accepts
 *  - the REST API response of GET /v1/files/:key/variables/local ({ meta: { variables, variableCollections } }),
 *  - the same objects without "meta", or as arrays (plugin exports),
 *  - W3C design tokens (DTCG) as Figma exports them: { light: <tokens>, dark: <tokens> } or one <tokens> tree for light.
 * Aliases are resolved. Only names the token file knows are kept (see addThemeFromVars).
 */
export function parseFigmaVariables(json, known) {
  const body = json.meta ?? json;
  if (body.variables && body.variableCollections) return parseFigmaRest(body, known);
  if (json.light || json.dark) return { light: parseDtcg(json.light ?? {}, known), dark: parseDtcg(json.dark ?? {}, known) };
  return { light: parseDtcg(json, known), dark: {} };
}

function pick(name, known) {
  return figmaNameCandidates(name).find((c) => known.has(c));
}

function parseFigmaRest(body, known) {
  const list = (x) => (Array.isArray(x) ? x : Object.values(x));
  const variables = new Map(list(body.variables).map((v) => [v.id, v]));
  const collections = new Map(list(body.variableCollections).map((c) => [c.id, c]));
  const out = { light: {}, dark: {} };
  const resolve = (v, modeName, seen = new Set()) => {
    if (seen.has(v.id)) throw new Error(`Figma alias loop at "${v.name}".`);
    seen.add(v.id);
    const col = collections.get(v.variableCollectionId);
    const modes = col?.modes ?? [];
    const mode = modes.find((m) => modeOf(m.name) === modeName) ?? modes.find((m) => m.modeId === col?.defaultModeId) ?? modes[0];
    const raw = v.valuesByMode[mode?.modeId] ?? Object.values(v.valuesByMode)[0];
    if (raw && raw.type === "VARIABLE_ALIAS") {
      const target = variables.get(raw.id);
      if (!target) throw new Error(`Figma variable "${v.name}" points to a variable that is not in the file.`);
      return resolve(target, modeName, seen);
    }
    if (v.resolvedType === "COLOR") return figmaColor(raw);
    return raw;
  };
  for (const v of variables.values()) {
    const key = pick(v.name, known);
    if (!key) continue;
    const col = collections.get(v.variableCollectionId);
    const modeNames = new Set((col?.modes ?? [{ name: "light" }]).map((m) => modeOf(m.name)));
    for (const mode of modeNames) out[mode][key] = resolve(v, mode);
  }
  return out;
}

function parseDtcg(tree, known) {
  const flat = new Map();
  const walk = (node, path) => {
    if (node && typeof node === "object" && "$value" in node) return void flat.set(path.join("."), node);
    for (const [k, v] of Object.entries(node ?? {})) if (!k.startsWith("$") && v && typeof v === "object") walk(v, [...path, k]);
  };
  walk(tree, []);
  const value = (token, seen = new Set()) => {
    let v = token.$value;
    if (typeof v === "string" && /^\{[^}]+\}$/.test(v)) {
      const ref = v.slice(1, -1);
      if (seen.has(ref) || !flat.has(ref)) throw new Error(`Design token alias {${ref}} cannot be resolved.`);
      seen.add(ref);
      return value(flat.get(ref), seen);
    }
    if (v && typeof v === "object" && "components" in v) {
      if (v.hex) return v.hex;
      const [r, g, b] = v.components;
      return figmaColor({ r, g, b, a: v.alpha ?? 1 });
    }
    if (v && typeof v === "object" && "value" in v && "unit" in v) return v.unit === "rem" ? v.value * 16 : v.value;
    return v;
  };
  const out = {};
  for (const [path, token] of flat) {
    const key = pick(path.replace(/\./g, "/"), known);
    if (key) out[key] = value(token);
  }
  return out;
}

/** Add a theme from Figma variables (REST API JSON or DTCG export). */
export function addThemeFromFigma(src, name, json, { label } = {}) {
  const known = new Set([...Object.keys(SHADCN_TO_ROLE), "primary", "primary-foreground", "ring", "radius", "font-sans", "font-serif", "font-heading", "font-mono", ...roleNames(src)]);
  const vars = parseFigmaVariables(json, known);
  if (!Object.keys(vars.light).length) throw new Error("No Figma variable matched a role or shadcn name (primary, background, surface-1 …).");
  return addThemeFromVars(src, name, vars, { label });
}

/** Move a colour's OKLCH lightness; used for hover / pressed of imported accents. */
export function shiftLightness(hex, dl) {
  const c = hexToOklch(hex);
  return oklchToHex({ ...c, l: Math.min(1, Math.max(0, c.l + dl)) });
}

function assertName(name) {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`Theme name "${name}" must be lowercase kebab-case.`);
}
