// Colour helpers: parsing, WCAG contrast, OKLCH conversion. No dependencies.

export function parseHex(hex) {
  const m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(hex.trim());
  if (!m) throw new Error(`Not a hex colour: ${hex}`);
  let h = m[1];
  if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
}

export function toHex({ r, g, b, a = 1 }) {
  const c = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}${a < 1 ? c(a * 255) : ""}`;
}

export const isHex = (v) => typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v.trim());

/** "r g b" channels (for rgb(var(--x) / <alpha-value>) in NativeWind). */
export function channels(hex) {
  const { r, g, b } = parseHex(hex);
  return `${r} ${g} ${b}`;
}

export function rgba(hex) {
  const { r, g, b, a } = parseHex(hex);
  return a < 1 ? `rgba(${r}, ${g}, ${b}, ${+a.toFixed(3)})` : `rgb(${r}, ${g}, ${b})`;
}

/** Alpha-composite fg over an opaque bg. */
export function composite(fg, bg) {
  const f = parseHex(fg);
  const b = parseHex(bg);
  const mix = (x, y) => x * f.a + y * (1 - f.a);
  return toHex({ r: mix(f.r, b.r), g: mix(f.g, b.g), b: mix(f.b, b.b) });
}

export function luminance(hex) {
  const { r, g, b } = parseHex(hex);
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(fg, bg) {
  const fgOpaque = parseHex(fg).a < 1 ? composite(fg, bg) : fg;
  const a = luminance(fgOpaque);
  const b = luminance(bg);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

// ---- OKLCH <-> sRGB (Björn Ottosson) ----------------------------------------

const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function hexToOklch(hex) {
  const { r, g, b } = parseHex(hex);
  const [lr, lg, lb] = [r, g, b].map((v) => toLinear(v / 255));
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.sqrt(A * A + B * B);
  const H = ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  return { l: L, c: C, h: H };
}

function oklchToLinear({ l: L, c: C, h: H }) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const inGamut = (rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

/** OKLCH -> hex, reducing chroma until the colour fits sRGB. */
export function oklchToHex({ l, c, h, alpha = 1 }) {
  let chroma = c;
  let lin = oklchToLinear({ l, c: chroma, h });
  while (!inGamut(lin) && chroma > 0) {
    chroma = Math.max(0, chroma - 0.002);
    lin = oklchToLinear({ l, c: chroma, h });
  }
  const [r, g, b] = lin.map((v) => fromLinear(Math.min(1, Math.max(0, v))) * 255);
  return toHex({ r, g, b, a: alpha });
}

/** Parse any CSS colour that shadcn themes use: hex, rgb(), hsl() (incl. bare "h s% l%"), oklch(). */
export function parseCssColor(input) {
  const v = input.trim().replace(/;$/, "");
  if (isHex(v)) return toHex(parseHex(v));
  let m = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/i.exec(v);
  if (m) {
    const l = m[2] ? +m[1] / 100 : +m[1];
    const alpha = m[5] === undefined ? 1 : m[6] ? +m[5] / 100 : +m[5];
    return oklchToHex({ l, c: +m[3], h: +m[4], alpha });
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)$/i.exec(v);
  if (m) {
    const a = m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4];
    return toHex({ r: +m[1], g: +m[2], b: +m[3], a });
  }
  m = /^(?:hsla?\()?\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)?$/i.exec(v);
  if (m) {
    const [h, s, l] = [+m[1], +m[2] / 100, +m[3] / 100];
    const k = (n) => (n + h / 30) % 12;
    const f = (n) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    const a = m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4];
    return toHex({ r: f(0) * 255, g: f(8) * 255, b: f(4) * 255, a });
  }
  throw new Error(`Unsupported colour: ${input}`);
}
