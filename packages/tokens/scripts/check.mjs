// kit-check: enforces the token rules in any React / React Native source.
// Every finding names the rule and, where one exists, the replacement.
import { loadModel } from "./model.mjs";

const PALETTE_HUES =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white";
const COLOR_UTILS = "bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|fill|stroke|from|via|to|divide|placeholder|caret|decoration|accent|shadow";
const PALETTE_CLASS = new RegExp(`^-?(${COLOR_UTILS})-(${PALETTE_HUES})(?:-(\\d{2,3}))?(?:/\\d+)?$`);
const RAW_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i;
const TYPE_SCALE = /^text-(xs|sm|base|lg|xl|[2-9]xl)$/;
const SHADOW_SCALE = /^shadow(-(2xs|xs|sm|md|lg|xl|2xl))?$/;
const CASE = /^(uppercase|lowercase|capitalize)$/;
const RAW_SIZE = /^-?(h|w|size|min-h|min-w|max-h|max-w)-(\d+(\.\d+)?|px)$/;

const SUGGEST_PALETTE = {
  bg: (hue, step) => (hue === "white" ? "bg-surface-1" : hue === "black" ? "bg-inverse" : ["red"].includes(hue) ? "bg-negative or bg-negative-subtle" : ["green", "emerald"].includes(hue) ? "bg-positive or bg-positive-subtle" : ["amber", "yellow", "orange"].includes(hue) ? "bg-warning or bg-warning-subtle" : +step <= 200 ? "bg-surface-2 / bg-surface-3 / bg-brand-subtle" : "bg-brand or bg-neutral-subtle"),
  text: (hue) => (hue === "white" ? "text-on-brand / text-on-inverse (match the fill)" : ["red"].includes(hue) ? "text-on-surface-negative" : ["green", "emerald"].includes(hue) ? "text-on-surface-positive" : ["amber", "yellow", "orange"].includes(hue) ? "text-on-surface-warning" : "text-on-surface / text-on-surface-subtle / text-on-surface-subtlest"),
  border: () => "border-line / border-line-input / border-line-control",
};

/** Split "md:data-[state=open]:[&>svg]:bg-brand" into variants and utility, bracket-aware. */
export function splitClass(cls) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of cls) {
    if (ch === "[" || ch === "(") depth++;
    if (ch === "]" || ch === ")") depth--;
    if (ch === ":" && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  parts.push(cur);
  const utility = parts.pop().replace(/^!/, "").replace(/!$/, "");
  return { variants: parts, utility };
}

function stringLiterals(line) {
  const out = [];
  const re = /(["'`])((?:\\.|(?!\1)[^\\])*)\1/g;
  let m;
  while ((m = re.exec(line))) out.push({ text: m[2], col: m.index + 1 });
  return out;
}

export function createChecker(model = loadModel(), options = {}) {
  const fills = new Set(model.roleNames.fill);
  const contents = new Set(model.roleNames.content);
  const lines = new Set(model.roleNames.line);
  const charts = new Set(model.roleNames.chart);
  const allowedOn = new Map();
  for (const [fg, bgs] of model.pairs.textMap) allowedOn.set(fg, new Set(bgs));
  const pairedFills = new Set(model.pairs.text.map(([, bg]) => bg));
  const exempt = new Set(model.pairs.exempt);
  const translucent = new Set([...fills].filter((f) => f.startsWith("overlay") || f === "scrim"));

  // Every hover/pressed fill pairs like its base: on-brand goes on brand-hover too.
  const baseFill = (f) => f.replace(/-(hover|pressed)$/, "");

  function familyFinding(util) {
    let m = /^(bg)-(.+?)(\/\d+)?$/.exec(util);
    if (m) {
      const role = m[2];
      if (contents.has(role)) return `"${util}": on-* roles are for text and icons; a fill has no prefix (e.g. bg-${role.replace(/^on-/, "").replace(/^surface.*/, "surface-1")})`;
      if (lines.has(role)) return `"${util}": line-* roles are for borders, rings and outlines`;
      return null;
    }
    m = /^(text|fill|stroke|placeholder|caret|decoration)-(.+?)(\/\d+)?$/.exec(util);
    if (m) {
      const role = m[2];
      // fill-/stroke- paint shapes (tooltip arrow, chart glyph), so fills are allowed there.
      if (fills.has(role) && !charts.has(role) && !["fill", "stroke"].includes(m[1])) {
        const hint = role.startsWith("brand") ? "text-on-surface-brand" : role.startsWith("negative") ? "text-on-surface-negative" : "text-on-surface*";
        return `"${util}": "${role}" is a fill; text and icons use on-* roles (${hint})`;
      }
      if (lines.has(role)) return `"${util}": line-* roles are for borders; text uses on-* roles`;
      return null;
    }
    m = /^(border(?:-[trblxyse])?|ring|ring-offset|outline|divide(?:-[xy])?)-(.+?)(\/\d+)?$/.exec(util);
    if (m) {
      const role = m[2];
      if (contents.has(role)) return `"${util}": borders use line-* roles (line, line-input, line-control …)`;
      if (fills.has(role) && !charts.has(role)) return `"${util}": "${role}" is a fill; borders use line-* roles (e.g. ${m[1]}-line-${role.startsWith("brand") ? "brand" : role.startsWith("negative") ? "negative" : "input"})`;
    }
    return null;
  }

  function checkClassList(text) {
    const findings = [];
    const tokens = text.split(/\s+/).filter(Boolean);
    const bgs = [];
    const fgs = [];
    for (const cls of tokens) {
      if (!/^[!-]?[a-z\[@&*]/i.test(cls) || cls.length > 200) continue;
      const { variants, utility } = splitClass(cls);
      const variantKey = variants.join(":");

      let m = PALETTE_CLASS.exec(utility);
      if (m) {
        const kind = m[1].startsWith("border") || ["ring", "outline", "divide"].includes(m[1]) ? "border" : m[1];
        const hint = SUGGEST_PALETTE[kind]?.(m[2], m[3]) ?? "a role token";
        findings.push({ rule: "palette-class", level: "error", message: `"${cls}": Tailwind palette colour; use ${hint}` });
        continue;
      }
      if (/-\[|^\[/.test(utility) && !/\[(var\()?--kit-/.test(utility) && !/^\[--/.test(utility)) {
        findings.push({ rule: "arbitrary-value", level: "error", message: `"${cls}": arbitrary value; use a token (TOKENS.md) or mark the line with // kit-allow: <reason>` });
        continue;
      }
      const fam = familyFinding(utility);
      if (fam) findings.push({ rule: "family", level: "error", message: fam });
      if (variants.includes("dark")) {
        findings.push({ rule: "dark-variant", level: "error", message: `"${cls}": modes come from tokens; drop the dark: variant` });
      }
      if (CASE.test(utility) && options.caseTransform !== false) {
        findings.push({ rule: "case-transform", level: "error", message: `"${cls}": breaks Turkish (i → İ, ı → I); write the text in the case you want` });
      }
      if (TYPE_SCALE.test(utility)) {
        findings.push({ rule: "type-scale", level: "warn", message: `"${cls}": use a text style (text-body-md, text-label, text-caption, text-heading-*)` });
      }
      if (/^(leading|tracking)-/.test(utility)) {
        findings.push({ rule: "type-scale", level: "warn", message: `"${cls}": line height and letter spacing come with the text style` });
      }
      if (SHADOW_SCALE.test(utility)) {
        findings.push({ rule: "shadow-scale", level: "warn", message: `"${cls}": use shadow-raised, shadow-overlay or shadow-modal` });
      }
      if (/^opacity-\d+$/.test(utility) && variants.some((v) => v === "disabled" || v.includes("disabled"))) {
        findings.push({ rule: "disabled-opacity", level: "warn", message: `"${cls}": disabled is a colour (bg-disabled text-on-disabled border-line-disabled), not opacity` });
      }
      if (options.strictSizes && RAW_SIZE.test(utility) && !/-(0|px|full|auto)$/.test(utility)) {
        findings.push({ rule: "raw-size", level: "warn", message: `"${cls}": component sizes use tokens (h-control-md, size-icon-md, size-check …)` });
      }

      m = /^bg-(.+?)(\/\d+)?$/.exec(utility);
      if (m && fills.has(m[1])) bgs.push({ role: m[1], variantKey, cls });
      m = /^text-(on-.+?)(\/\d+)?$/.exec(utility);
      if (m && contents.has(m[1])) fgs.push({ role: m[1], variantKey, cls });
    }

    // Pair rule: content is named after its fill. For each variant scope, the fill and
    // the content in effect are that scope's own, falling back to the unprefixed ones.
    const scopes = new Set(["", ...bgs.map((b) => b.variantKey), ...fgs.map((f) => f.variantKey)]);
    const seen = new Set();
    const combos = [];
    for (const scope of scopes) {
      const scopeBgs = bgs.filter((b) => b.variantKey === scope);
      const scopeFgs = fgs.filter((f) => f.variantKey === scope);
      const effBgs = scopeBgs.length ? scopeBgs : bgs.filter((b) => b.variantKey === "");
      const effFgs = scopeFgs.length ? scopeFgs : fgs.filter((f) => f.variantKey === "");
      for (const fg of effFgs) for (const bg of effBgs) {
        const key = `${fg.cls}|${bg.cls}`;
        if (!seen.has(key)) {
          seen.add(key);
          combos.push([fg, bg]);
        }
      }
    }
    for (const [fg, bg] of combos) {
      if (exempt.has(fg.role)) continue;
      const ok = allowedOn.get(fg.role);
      {
        if (translucent.has(bg.role)) continue;
        const base = baseFill(bg.role);
        if (!pairedFills.has(base) && !pairedFills.has(bg.role)) {
          if (bg.role.endsWith("-mark")) {
            findings.push({ rule: "pair", level: "error", message: `"${fg.cls}" on "${bg.cls}": marks carry no text` });
          }
          continue;
        }
        if (!ok || !(ok.has(bg.role) || ok.has(base))) {
          const expected = model.pairs.textMap.filter(([, list]) => list.includes(base)).map(([f]) => `text-${f}`);
          findings.push({
            rule: "pair",
            level: "error",
            message: `"${fg.cls}" on "${bg.cls}": content is named after its fill; use ${expected.join(" / ") || "a matching on-* role"}`,
          });
        }
      }
    }
    return findings;
  }

  function checkSource(source, file = "<source>") {
    const out = [];
    const isCss = /\.(css|scss)$/.test(file);
    const srcLines = source.split("\n");
    srcLines.forEach((line, i) => {
      const prev = srcLines[i - 1] ?? "";
      if (/kit-allow/.test(line) || /kit-allow/.test(prev)) return;
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
      if (!isCss && RAW_COLOR.test(line) && !/\b(href|src|url|id)=|import |from ["']/.test(line)) {
        const col = line.search(RAW_COLOR) + 1;
        out.push({ file, line: i + 1, col, rule: "raw-color", level: "error", message: "raw colour value; use a role token (bg-*, text-on-*, border-line-*) or the tokens export" });
      }
      if (isCss) {
        if (RAW_COLOR.test(line) && !/--kit-/.test(line)) {
          out.push({ file, line: i + 1, col: line.search(RAW_COLOR) + 1, rule: "raw-color", level: "error", message: "raw colour in CSS; use var(--kit-<role>)" });
        }
        return;
      }
      for (const lit of stringLiterals(line)) {
        for (const f of checkClassList(lit.text)) out.push({ file, line: i + 1, col: lit.col, ...f });
      }
    });
    return out;
  }

  return { checkSource, checkClassList };
}

export function formatFindings(findings) {
  return findings.map((f) => `${f.file}:${f.line}:${f.col}  ${f.level === "error" ? "error" : "warn "}  ${f.rule.padEnd(16)} ${f.message}`).join("\n");
}
