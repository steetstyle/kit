// Every component of the Kit catalog, described once. A spec says what the agent may send (props), what assistive
// technology gets (a11y, named), which Kit components it stands for (kit) and how it looks in use (example).
// The renderers, describeKitCatalog(), the stories, the app gallery and the coverage tests all read this file:
// add a Kit component to packages/ui and the coverage test fails until it is here or in KIT_EXCLUDED.
import type { Component } from "./types.ts";
import { ALIGN_TEXT, GAP, ICON_SIZE, PADDING, RADIUS, SURFACE, TEXT_STYLE, TONE } from "./kit-foundations.ts";
import { KIT_VARIANTS, type KitVariantFile } from "./kit-variants.ts";

type PropType = "string" | "number" | "boolean" | "enum" | "child" | "children" | "action" | "array" | "object" | "trigger";
export interface PropSpec {
  type: PropType;
  values?: readonly string[];
  required?: boolean;
  /** Accepts a data binding ({"@path"}) or a function call ({"@call"}). */
  dynamic?: boolean;
  description: string;
  /** The enum is read from this Kit component's cva() variants (kit-variants.ts), so new Kit variants arrive on their own. */
  kitVariant?: { file: KitVariantFile; group: string };
}
export type Layer = "foundation" | "primitive" | "component" | "pattern";
export interface ComponentExample {
  /** A valid component list whose root is "root". */
  components: Component[];
  dataModel?: Record<string, unknown>;
}
export interface ComponentSpec {
  layer: Layer;
  /** Part of the A2UI basic catalog (Kit adds optional properties). */
  basic?: boolean;
  /** Kit components (packages/ui/src/components/<id>.tsx) this one stands for. */
  kit: readonly string[];
  description: string;
  props: Record<string, PropSpec>;
  /** What the renderer does for assistive technology, and what the agent must give it. */
  a11y: string;
  /** The prop that names the component for screen readers; missing (and no @accessibility.label) is an error. */
  named?: { prop: string; why: string };
  /** Shown in the stories and the app gallery, and checked by the tests. */
  example: ComponentExample;
}

/* ── Spec helpers ── */

const s = (description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "string", dynamic: true, description, ...extra });
const e = (values: readonly string[], description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "enum", values, description, ...extra });
const n = (description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "number", dynamic: true, description, ...extra });
const b = (description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "boolean", dynamic: true, description, ...extra });
const child = (description: string, required = true): PropSpec => ({ type: "child", required, description });
const action = (description: string, required = true): PropSpec => ({ type: "action", required, description });
type VariantGroups<F extends KitVariantFile> = (typeof KIT_VARIANTS)[F];
type VariantValue<F extends KitVariantFile, G extends keyof VariantGroups<F>> = VariantGroups<F>[G] extends { values: readonly (infer V)[] } ? V : never;
const groupOf = (file: KitVariantFile, group: string) => (KIT_VARIANTS[file] as Record<string, { values: readonly string[]; default?: string }>)[group];

/** A Kit variant group as an enum. `aliases` add basic-catalog names (mapped by the renderer); `omit` drops values the renderer picks itself. */
const kv = (file: KitVariantFile, group: string, description: string, opt: { aliases?: readonly string[]; omit?: (v: string) => boolean } = {}): PropSpec => {
  const g = groupOf(file, group);
  const values = [...(opt.aliases ?? []), ...g.values.filter((v) => !opt.omit?.(v))];
  return { type: "enum", values, description: g.default ? `${description} Default ${g.default}.`.trim() : description, kitVariant: { file, group } };
};

/**
 * The value a renderer passes to the Kit component: `value` when it is one of the group's values, else the group's default.
 * Typed by the generated file, so the result fits the Kit component's prop.
 */
export function kitVariant<F extends KitVariantFile, G extends keyof VariantGroups<F> & string>(file: F, group: G, value: unknown, fallback?: VariantValue<F, G>): VariantValue<F, G> {
  const g = groupOf(file, group);
  return ((g.values as readonly unknown[]).includes(value) ? value : (fallback ?? g.default ?? g.values[0])) as VariantValue<F, G>;
}

const BASIC_BUTTON: Record<string, string> = { default: "secondary", borderless: "ghost" };

/** Button variant and size for a node: basic names mapped, unknown values to the defaults, icon-only to the square size. */
export function kitButton(variant: unknown, size: unknown, iconOnly: boolean): { variant: VariantValue<"button", "variant">; size: VariantValue<"button", "size"> } {
  const name = typeof variant === "string" ? variant : "default";
  const v = kitVariant("button", "variant", BASIC_BUTTON[name] ?? name, "secondary");
  const text = kitVariant("button", "size", size, "md");
  const plain = text.startsWith("icon") ? "md" : text;
  const square = plain === "md" ? "icon" : `icon-${plain}`;
  return { variant: v, size: iconOnly ? kitVariant("button", "size", square, "icon") : (plain as VariantValue<"button", "size">) };
}

/** Variant groups of covered Kit components that A2UI does not expose, with the reason. The coverage test reads it. */
export const KIT_VARIANTS_NOT_EXPOSED: Record<string, string> = {
  "sheet.side": "Drawer takes `side` bottom or end: end follows the reading direction, so an agent never picks left or right.",
};

const trigger: PropSpec = { type: "trigger", required: true, description: "The button that opens it: {label, icon?, iconOnly?, variant?}. With iconOnly, label stays its accessible name." };

const LAYOUT_PROPS = {
  gap: e(GAP, "Space between children. Default sm."),
  padding: e(PADDING, "Inner space. Default none."),
  surface: e(SURFACE, "Fill. Text inside keeps a readable tone."),
  radius: e(RADIUS, "Corner radius; use with surface or border."),
  border: b("Draws the default line around the box."),
};
const TONE_PROP = e(TONE, "Text colour role. Falls back to default when it is not readable on the fill.");
const OPTIONS: PropSpec = { type: "array", required: true, description: "[{label, value}]; label may be dynamic." };
const CHILDREN: PropSpec = { type: "children", required: true, description: "Ids, or {path, componentId} for a template." };
const NAME = (why = "so it has a name for screen readers") => ({ prop: "label", why });

/* ── Example helpers: synthetic Turkish content ── */

const t = (id: string, text: string, extra: Partial<Component> = {}): Component => ({ id, component: "Text", text, ...extra });
const btn = (id: string, label: string, extra: Partial<Component> = {}): Component[] => [
  { id, component: "Button", child: `${id}_t`, action: { event: { name: id } }, ...extra },
  t(`${id}_t`, label),
];
const one = (c: Omit<Component, "id">, dataModel?: Record<string, unknown>): ComponentExample => ({ components: [{ id: "root", ...c } as Component], dataModel });
const many = (components: Component[], dataModel?: Record<string, unknown>): ComponentExample => ({ components, dataModel });

const MONTHS = [
  { ay: "Temmuz", satis: 186, iade: 22, hedef: 200 },
  { ay: "Ağustos", satis: 305, iade: 41, hedef: 220 },
  { ay: "Eylül", satis: 237, iade: 35, hedef: 240 },
  { ay: "Ekim", satis: 273, iade: 28, hedef: 260 },
  { ay: "Kasım", satis: 209, iade: 30, hedef: 280 },
  { ay: "Aralık", satis: 314, iade: 33, hedef: 300 },
];
const CITIES = [
  { label: "İstanbul", value: "ist" },
  { label: "İzmir", value: "izm" },
  { label: "Çanakkale", value: "cnk" },
  { label: "Muğla", value: "mug" },
  { label: "Şanlıurfa", value: "sfa" },
];

export const KIT_COMPONENTS: Record<string, ComponentSpec> = {
  /* ── Foundations: layout and type. Everything else sits in these. ── */
  Row: {
    layer: "foundation",
    basic: true,
    kit: [],
    description: "Horizontal stack; wraps when it runs out of room.",
    props: { children: CHILDREN, justify: e(["start", "center", "end", "spaceBetween", "spaceAround", "spaceEvenly"], "Main axis."), align: e(["start", "center", "end", "stretch"], "Cross axis."), wrap: b("Wrap onto new lines. Default true."), ...LAYOUT_PROPS },
    a11y: "Give @accessibility.label to make it a named group.",
    example: many([{ id: "root", component: "Row", gap: "sm", align: "center", children: ["a", "b", "c"] }, ...["a", "b", "c"].map((k, i): Component => ({ id: k, component: "Badge", text: ["Yeni", "Kargoda", "Teslim edildi"][i]!, tone: (["brand", "info", "positive"] as const)[i] }))]),
  },
  Column: {
    layer: "foundation",
    basic: true,
    kit: [],
    description: "Vertical stack.",
    props: { children: CHILDREN, justify: e(["start", "center", "end", "spaceBetween"], "Main axis."), align: e(["start", "center", "end", "stretch"], "Cross axis."), ...LAYOUT_PROPS },
    a11y: "Give @accessibility.label to make it a named group; @accessibility.live announces changes.",
    example: many([{ id: "root", component: "Column", surface: "surface-2", padding: "lg", radius: "lg", gap: "xs", children: ["h", "p"] }, t("h", "Teslimat adresi", { style: "label" }), t("p", "Atatürk Cad. No: 12, Karşıyaka / İzmir", { tone: "subtle" })]),
  },
  Text: {
    layer: "foundation",
    basic: true,
    kit: [],
    description: "Text with a Markdown subset (bold, italic, code, links, lists, headings).",
    props: { text: s("The text.", { required: true }), variant: e(["h1", "h2", "h3", "h4", "h5", "body", "caption"], "Basic catalog style."), style: e(TEXT_STYLE, "Kit type role; wins over variant."), tone: TONE_PROP, align: e(ALIGN_TEXT, "Alignment."), level: n("Heading level 1–6 for heading styles.") },
    a11y: "Heading styles are headings for screen readers (level from `level`, else display 1, heading-lg 2, heading-md 3, heading-sm 4).",
    example: one({ component: "Text", text: "Siparişiniz **yarın** teslim edilir. Ayrıntılar için `SIP-1042` numarasını kullanın." }),
  },
  Divider: { layer: "foundation", basic: true, kit: ["separator"], description: "Separator line.", props: { axis: e(["horizontal", "vertical"], "Direction.") }, a11y: "Decorative.", example: one({ component: "Divider" }) },

  /* ── Primitives: the smallest pieces with meaning. ── */
  Icon: {
    layer: "primitive",
    basic: true,
    kit: [],
    description: "Icon by basic catalog name, or {svgPath}.",
    props: { name: s("Icon name.", { required: true }), size: e(ICON_SIZE, "Default md."), tone: TONE_PROP },
    a11y: "Decorative unless @accessibility.label is given.",
    example: one({ component: "Icon", name: "favorite", size: "lg", tone: "negative", "@accessibility": { label: "Favorilerde" } }),
  },
  Image: {
    layer: "primitive",
    basic: true,
    kit: ["aspect-ratio"],
    description: "Image from an http(s) or data: URL. With `ratio` it keeps that shape at any width.",
    props: {
      url: s("Image URL.", { required: true }),
      description: s("Alt text. \"\" marks the image decorative.", { required: true }),
      fit: e(["contain", "cover", "fill", "none", "scaleDown"], "Fit."),
      variant: e(["icon", "avatar", "smallFeature", "mediumFeature", "largeFeature", "header"], "Size."),
      ratio: e(["1:1", "4:3", "3:2", "16:9", "21:9"], "Keeps this width:height ratio and fills the width; wins over variant."),
    },
    a11y: "`description` is required: the alt text, or \"\" for a decorative image.",
    example: one({
      component: "Image",
      ratio: "16:9",
      fit: "cover",
      description: "Mavi zemin üzerinde turuncu bir daire",
      // kit-allow: sample image data, not a UI colour
      url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90'><rect width='160' height='90' fill='%232547d0'/><circle cx='80' cy='45' r='24' fill='%23f59e0b'/></svg>",
    }),
  },
  Badge: {
    layer: "primitive",
    kit: ["badge"],
    description: "Short status label.",
    props: { text: s("Label.", { required: true }), tone: kv("badge", "tone", "Meaning."), appearance: kv("badge", "appearance", "Look.") },
    a11y: "Read as text; do not use colour alone to carry meaning, the text must say it.",
    example: many([{ id: "root", component: "Row", gap: "sm", children: ["a", "b"] }, { id: "a", component: "Badge", text: "Ödendi", tone: "positive" }, { id: "b", component: "Badge", text: "İptal", tone: "negative", appearance: "solid" }]),
  },
  Avatar: {
    layer: "primitive",
    kit: ["avatar"],
    description: "Person or account picture; initials when there is no image.",
    props: { name: s("Full name.", { required: true }), url: s("Image URL."), size: e(["sm", "md", "lg"], "Default md.") },
    a11y: "Labelled with `name`.",
    named: { prop: "name", why: "for its label" },
    example: one({ component: "Avatar", name: "Çağla Öztürk", size: "lg" }),
  },
  Spinner: { layer: "primitive", kit: ["spinner"], description: "Indeterminate progress.", props: { label: s("What is loading.", { required: true }) }, a11y: "A status with `label`.", named: NAME("to say what is loading"), example: one({ component: "Spinner", label: "Kargo bilgisi yükleniyor" }) },
  Progress: {
    layer: "primitive",
    kit: ["progress"],
    description: "Determinate progress bar.",
    props: { value: n("Current value.", { required: true }), max: n("Default 100."), label: s("What is measured.", { required: true }), showValue: b("Shows the percent next to the label.") },
    a11y: "A progressbar named by `label`, with its value.",
    named: NAME("to say what is loading"),
    example: one({ component: "Progress", label: "Profil tamamlandı", value: 64, showValue: true }),
  },
  Skeleton: { layer: "primitive", kit: ["skeleton"], description: "Loading placeholder.", props: { shape: e(["line", "block", "circle"], "Default line."), lines: { type: "number", description: "Number of lines for shape line. Default 1." } }, a11y: "Hidden from screen readers; pair with a Spinner or live text.", example: one({ component: "Skeleton", lines: 3 }) },
  Button: {
    layer: "primitive",
    basic: true,
    kit: ["button"],
    description: "Action. The child is usually a Text; an Icon child makes an icon button.",
    props: {
      child: child("Content id."),
      action: action("{event:{name, context}} or {functionCall}."),
      variant: kv("button", "variant", "Kit variant; the basic names default and borderless map to secondary and ghost.", { aliases: ["default", "borderless"] }),
      size: kv("button", "size", "Height. An icon-only button takes the matching square size.", { omit: (v) => v.startsWith("icon") }),
      icon: s("Leading icon name."),
    },
    a11y: "An icon-only button needs @accessibility.label. @checks disable the button and their first message becomes its description.",
    example: many([{ id: "root", component: "Row", gap: "sm", children: ["save", "cancel"] }, ...btn("save", "Kaydet", { variant: "primary", icon: "check" }), ...btn("cancel", "Vazgeç", { variant: "ghost" })]),
  },
  Kbd: {
    layer: "primitive",
    kit: ["kbd"],
    description: "Keyboard keys of a shortcut.",
    props: { keys: { type: "array", required: true, description: "Key names in order: [\"Ctrl\", \"K\"]." } },
    a11y: "Read as one text, keys joined by \"+\".",
    example: many([{ id: "root", component: "Row", gap: "sm", align: "center", children: ["l", "k"] }, t("l", "Aramayı aç", { tone: "subtle" }), { id: "k", component: "Kbd", keys: ["Ctrl", "K"] }]),
  },
  Toggle: {
    layer: "primitive",
    kit: ["toggle"],
    description: "Button that stays pressed (Kalın, Favori). Bind `value` to keep the state.",
    props: { label: s("Text, or the accessible name when iconOnly.", { required: true }), value: b("Pressed; bind with {\"@path\"}."), icon: s("Icon name."), iconOnly: { type: "boolean", description: "Shows only the icon." }, variant: kv("toggle", "variant", "Look."), size: kv("toggle", "size", "Height."), action: action("Run after each change.", false) },
    a11y: "A toggle button with pressed state, named by `label`.",
    named: NAME(),
    example: many(
      [
        { id: "root", component: "Row", gap: "xs", children: ["bold", "fav"] },
        { id: "bold", component: "Toggle", label: "Bildirim al", icon: "notifications", iconOnly: true, variant: "outline", value: { "@path": "/bold" } },
        { id: "fav", component: "Toggle", label: "Favori", icon: "favorite", value: { "@path": "/fav" } },
      ],
      { bold: true, fav: false },
    ),
  },
  ButtonGroup: {
    layer: "primitive",
    kit: ["button-group"],
    description: "Related actions joined into one control.",
    props: { label: s("What the buttons do together.", { required: true }), items: { type: "array", required: true, description: "[{label, action, icon?, iconOnly?}]; an iconOnly item uses label as its name." }, variant: e(["outline", "secondary"], "Default outline."), orientation: kv("button-group", "orientation", "Direction.") },
    a11y: "A group named by `label`; every button has a name.",
    named: NAME(),
    example: one({
      component: "ButtonGroup",
      label: "Sipariş",
      items: [
        { label: "Önceki sipariş", icon: "arrowBack", iconOnly: true, action: { event: { name: "prev" } } },
        { label: "Faturayı indir", icon: "download", action: { event: { name: "invoice" } } },
        { label: "Sonraki sipariş", icon: "arrowForward", iconOnly: true, action: { event: { name: "next" } } },
      ],
    }),
  },

  /* ── Inputs: primitives with a data binding. ── */
  TextField: {
    layer: "primitive",
    basic: true,
    kit: ["input", "textarea", "field", "label", "input-group"],
    description: "Text input. `prefix` / `suffix` add fixed text inside the field (₺, https://, .com.tr).",
    props: {
      label: s("Visible label.", { required: true }),
      value: s("Bind with {\"@path\"}."),
      variant: e(["shortText", "longText", "number", "obscured"], "Kind."),
      placeholder: s("Example value; never the only label."),
      description: s("Help text under the field."),
      prefix: s("Fixed text before the value."),
      suffix: s("Fixed text after the value."),
    },
    a11y: "Labelled by `label`; @checks errors are announced and linked with aria-describedby. Prefix and suffix are read with the label.",
    named: NAME("so the field has a name"),
    example: many(
      [
        { id: "root", component: "Column", gap: "form", children: ["name", "price"] },
        { id: "name", component: "TextField", label: "Mağaza adı", value: { "@path": "/shop" }, description: "Müşteriler bu adı görür." },
        { id: "price", component: "TextField", label: "Fiyat", variant: "number", prefix: "₺", suffix: "KDV dahil", value: { "@path": "/price" } },
      ],
      { shop: "Çiçekçi Şükran", price: "249,90" },
    ),
  },
  CheckBox: {
    layer: "primitive",
    basic: true,
    kit: ["checkbox"],
    description: "One yes/no choice.",
    props: { label: s("Label.", { required: true }), value: b("Bind with {\"@path\"}.") },
    a11y: "Labelled by `label`.",
    named: NAME("so the field has a name"),
    example: one({ component: "CheckBox", label: "Fatura adresim aynı", value: { "@path": "/same" } }, { same: true }),
  },
  Switch: {
    layer: "primitive",
    kit: ["switch"],
    description: "On/off setting that applies at once.",
    props: { label: s("Label.", { required: true }), value: b("Bind with {\"@path\"}."), description: s("Help text.") },
    a11y: "A switch labelled by `label`; the description is its hint.",
    named: NAME("so the field has a name"),
    example: one({ component: "Switch", label: "Kargo bildirimleri", description: "Kargo durumu değişince haber ver.", value: { "@path": "/on" } }, { on: true }),
  },
  ChoicePicker: {
    layer: "primitive",
    basic: true,
    kit: ["radio-group", "toggle-group"],
    description: "Radio list, check list or chips.",
    props: { label: s("Group label.", { required: true }), options: OPTIONS, value: { type: "array", dynamic: true, description: "Selected values; bind with {\"@path\"}." }, variant: e(["mutuallyExclusive", "multipleSelection"], "Single or multiple."), displayStyle: e(["checkbox", "chips"], "Look."), filterable: b("Adds a filter field.") },
    a11y: "A group named by `label`; chips are toggle buttons with pressed state.",
    named: NAME("so the field has a name"),
    example: one(
      {
        component: "ChoicePicker",
        label: "Teslimat",
        variant: "mutuallyExclusive",
        value: { "@path": "/ship" },
        options: [
          { label: "Standart (2–4 gün)", value: "std" },
          { label: "Hızlı (yarın)", value: "fast" },
          { label: "Mağazadan teslim", value: "store" },
        ],
      },
      { ship: ["std"] },
    ),
  },
  Select: {
    layer: "primitive",
    kit: ["select"],
    description: "Single choice from a long list, in a menu.",
    props: { label: s("Label.", { required: true }), options: OPTIONS, value: s("Selected value; bind with {\"@path\"}."), placeholder: s("Shown when nothing is chosen.") },
    a11y: "A combobox labelled by `label`.",
    named: NAME("so the field has a name"),
    example: one({ component: "Select", label: "Şehir", placeholder: "Seçin", options: CITIES, value: { "@path": "/city" } }, { city: "izm" }),
  },
  Combobox: {
    layer: "primitive",
    kit: ["combobox"],
    description: "Single choice from a long list, with a search field.",
    props: { label: s("Label.", { required: true }), options: OPTIONS, value: s("Selected value; bind with {\"@path\"}."), placeholder: s("Shown when nothing is chosen."), searchPlaceholder: s("Search field hint."), emptyText: s("Shown when nothing matches.") },
    a11y: "A combobox labelled by `label`; the list filters as you type.",
    named: NAME("so the field has a name"),
    example: one({ component: "Combobox", label: "Şehir", placeholder: "Şehir seçin", searchPlaceholder: "Şehir ara…", emptyText: "Şehir bulunamadı.", options: CITIES, value: { "@path": "/city" } }, { city: "" }),
  },
  Slider: {
    layer: "primitive",
    basic: true,
    kit: ["slider"],
    description: "Number in a range.",
    props: { label: s("Label.", { required: true }), value: n("Bind with {\"@path\"}."), min: { type: "number", description: "Default 0." }, max: { type: "number", description: "Default 100." }, steps: { type: "number", description: "Intervals between min and max." } },
    a11y: "A slider named by `label`; arrow keys change it.",
    named: NAME("so the field has a name"),
    example: one({ component: "Slider", label: "Bütçe (₺)", min: 0, max: 5000, steps: 50, value: { "@path": "/budget" } }, { budget: 1500 }),
  },
  DateTimeInput: {
    layer: "primitive",
    basic: true,
    kit: ["date-picker"],
    description: "Date and/or time, in a field that opens a calendar.",
    props: { label: s("Label.", { required: true }), value: s("ISO date/time; bind with {\"@path\"}."), enableDate: b("Date part. Default true."), enableTime: b("Time part.") },
    a11y: "Each part is labelled.",
    named: NAME("so the field has a name"),
    example: one({ component: "DateTimeInput", label: "Teslim tarihi", value: { "@path": "/day" } }, { day: "2026-12-18" }),
  },
  Calendar: {
    layer: "primitive",
    kit: ["calendar"],
    description: "Month grid shown in place, to pick one day.",
    props: { label: s("What the day is for.", { required: true }), value: s("ISO date (2026-12-18); bind with {\"@path\"}."), action: action("Run after a day is picked.", false) },
    a11y: "A grid named by `label`; each day is a button with its full date; arrow keys move between days.",
    named: NAME(),
    example: one({ component: "Calendar", label: "Randevu günü", value: { "@path": "/day" } }, { day: "2026-12-18" }),
  },
  CodeInput: {
    layer: "primitive",
    kit: ["input-otp"],
    description: "One-time code, one box per digit.",
    props: { label: s("Label.", { required: true }), value: s("Bind with {\"@path\"}."), length: e(["4", "6"], "Digits. Default 6."), description: s("Help text."), action: action("Run when every digit is filled.", false) },
    a11y: "One field named by `label`; the code is read in full and the platform can fill it from an SMS.",
    named: NAME("so the field has a name"),
    example: one({ component: "CodeInput", label: "Doğrulama kodu", description: "Telefonunuza gelen 6 haneli kod.", value: { "@path": "/code" } }, { code: "" }),
  },

  /* ── Components: composed pieces. ── */
  Card: {
    layer: "component",
    basic: true,
    kit: ["card"],
    description: "Raised box. Optional header with title and description.",
    props: { child: child("Content id."), title: s("Header title (a heading)."), description: s("Header text."), footer: child("Footer id (usually a Row of Buttons).", false), padding: e(PADDING, "Content inset. Default card.") },
    a11y: "The title is a heading; give it when the card is a section.",
    example: many([{ id: "root", component: "Card", title: "Haftalık özet", description: "8–14 Aralık", child: "body" }, t("body", "Bu hafta **42** sipariş geldi; 3'ü iade edildi.")]),
  },
  Tabs: {
    layer: "component",
    basic: true,
    kit: ["tabs"],
    description: "Tabbed panels.",
    props: { tabs: { type: "array", required: true, description: "[{title, child}]." } },
    a11y: "Tablist with arrow-key navigation.",
    example: many([
      { id: "root", component: "Tabs", tabs: [{ title: "Açıklama", child: "a" }, { title: "Yorumlar (12)", child: "b" }] },
      t("a", "El yapımı seramik kupa, 350 ml."),
      t("b", "Ortalama puan 4,6 / 5."),
    ]),
  },
  Modal: {
    layer: "component",
    basic: true,
    kit: ["dialog"],
    description: "Dialog opened by its trigger.",
    props: { trigger: child("Trigger id (a Button)."), content: child("Content id.") },
    a11y: "@accessibility.label is the dialog's title, shown at the top and read as its name (required). Focus moves in and returns to the trigger.",
    example: many([{ id: "root", component: "Modal", "@accessibility": { label: "İade koşulları" }, trigger: "open", content: "body" }, ...btn("open", "İade koşulları", { variant: "outline" }), t("body", "Ürünü 14 gün içinde, faturasıyla birlikte iade edebilirsiniz.")]),
  },
  List: {
    layer: "component",
    basic: true,
    kit: [],
    description: "List of items, vertical or horizontal (scrolls).",
    props: { children: CHILDREN, direction: e(["vertical", "horizontal"], "Default vertical."), align: e(["start", "center", "end", "stretch"], "Cross axis."), gap: e(GAP, "Default sm.") },
    a11y: "A list; give @accessibility.label.",
    example: many([
      { id: "root", component: "List", "@accessibility": { label: "Son siparişler" }, gap: "xs", children: { path: "/orders", componentId: "row" } },
      { id: "row", component: "Item", title: { "@path": "name" }, description: { "@path": "when" }, variant: "outline" },
    ], { orders: [{ name: "Seramik kupa", when: "Bugün, 09:12" }, { name: "Keten örtü", when: "Dün, 18:40" }] }),
  },
  Alert: {
    layer: "component",
    kit: ["alert"],
    description: "Message box with a tone icon.",
    props: { tone: kv("alert", "tone", "Meaning and icon."), title: s("Bold first line."), text: s("Body text.", { required: true }), action: child("Button id on the right.", false) },
    a11y: "warning and negative are alerts (announced at once); the others are status messages.",
    example: one({ component: "Alert", tone: "warning", title: "Adres eksik", text: "Kargo için kapı numarasını ekleyin." }),
  },
  Accordion: {
    layer: "component",
    kit: ["accordion"],
    description: "Sections that open and close.",
    props: { items: { type: "array", required: true, description: "[{title, child}]." }, multiple: { type: "boolean", description: "Several open at once." }, open: { type: "array", description: "Indexes open at first." } },
    a11y: "Each title is a button with expanded state inside a heading.",
    example: many([
      { id: "root", component: "Accordion", open: [0], items: [{ title: "Kargo ne zaman gelir?", child: "a" }, { title: "Nasıl iade ederim?", child: "b" }] },
      t("a", "İstanbul içi 1, diğer şehirler 2–4 iş günü."),
      t("b", "Siparişlerim sayfasından iade talebi oluşturun."),
    ]),
  },
  Collapsible: {
    layer: "component",
    kit: ["collapsible"],
    description: "One section that opens and closes under its title.",
    props: { title: s("Always visible title.", { required: true }), child: child("Content id."), open: { type: "boolean", description: "Open at first." } },
    a11y: "The title is a button with expanded state.",
    named: { prop: "title", why: "for its button" },
    example: many([{ id: "root", component: "Collapsible", title: "3 ürün daha", child: "more" }, t("more", "Keten örtü, Bambu tabak, Zeytinyağlı sabun")]),
  },
  Item: {
    layer: "component",
    kit: ["item"],
    description: "List row: icon or avatar, title, description, trailing content. With an action it is pressable.",
    props: { title: s("Title.", { required: true }), description: s("Second line."), icon: s("Leading icon name."), avatar: s("Leading avatar name (initials)."), trailing: child("Id on the right (Badge, Text, Button).", false), action: action("Makes the row a button.", false), variant: kv("item", "variant", "Look."), size: kv("item", "size", "Row height.") },
    a11y: "A pressable row is one button named by its title and description.",
    named: { prop: "title", why: "for its name" },
    example: many([{ id: "root", component: "Item", icon: "locationOn", title: "Ev adresi", description: "Karşıyaka / İzmir", trailing: "b", variant: "outline", action: { event: { name: "edit_address" } } }, { id: "b", component: "Badge", text: "Varsayılan" }]),
  },
  Empty: {
    layer: "component",
    kit: ["empty"],
    description: "Empty or zero state.",
    props: { icon: s("Icon name."), title: s("Title.", { required: true }), text: s("Explanation."), action: child("Button id.", false) },
    a11y: "The title is a heading.",
    example: many([{ id: "root", component: "Empty", icon: "shoppingCart", title: "Sepetiniz boş", text: "Beğendiğiniz ürünleri buraya ekleyin.", action: "go" }, ...btn("go", "Alışverişe başla", { variant: "primary" })]),
  },
  Table: {
    layer: "component",
    kit: ["data-table", "table"],
    description: "Data table with sortable columns.",
    props: {
      caption: s("What the table shows.", { required: true }),
      columns: { type: "array", required: true, description: "[{key, label, align?: start|end}]." },
      rows: { type: "array", dynamic: true, required: true, description: "Array of objects, or a binding to one." },
      pageSize: { type: "number", description: "Rows per page." },
    },
    a11y: "Named by `caption`; headers are sort buttons that say their order.",
    named: { prop: "caption", why: "so the table has a name" },
    example: one(
      { component: "Table", caption: "Aylık satış ve iade", columns: [{ key: "ay", label: "Ay" }, { key: "satis", label: "Satış", align: "end" }, { key: "iade", label: "İade", align: "end" }], rows: { "@path": "/months" }, pageSize: 3 },
      { months: MONTHS },
    ),
  },
  KeyValue: {
    layer: "component",
    kit: [],
    description: "Label / value pairs (order summary, details).",
    props: { items: { type: "array", required: true, description: "[{label, value}]; both may be dynamic." }, columns: e(["1", "2"], "Default 1.") },
    a11y: "A description list: each value is read with its label.",
    example: one({ component: "KeyValue", items: [{ label: "Ara toplam", value: "₺1.120,00" }, { label: "Kargo", value: "₺129,90" }, { label: "Toplam", value: "₺1.249,90" }] }),
  },
  Breadcrumb: {
    layer: "component",
    kit: ["breadcrumb"],
    description: "Where the page sits: links to the levels above; the last item is the current page.",
    props: { items: { type: "array", required: true, description: "[{label, action?}]; the last one is the current page." }, label: s("Name of the trail. Default \"Sayfa yolu\" / \"Breadcrumb\".") },
    a11y: "A navigation landmark; the current page is marked as current.",
    example: one({ component: "Breadcrumb", items: [{ label: "Ana sayfa", action: { event: { name: "go", context: { to: "home" } } } }, { label: "Siparişler", action: { event: { name: "go", context: { to: "orders" } } } }, { label: "SIP-1042" }] }),
  },
  Pagination: {
    layer: "component",
    kit: ["pagination"],
    description: "Page numbers with previous and next.",
    props: { page: n("Current page, from 1; bind with {\"@path\"} so a press changes it.", { required: true }), pages: n("Number of pages.", { required: true }), label: s("Name of the navigation. Default \"Sayfalar\" / \"Pagination\"."), action: action("Run after the page changes.", false) },
    a11y: "A navigation landmark; the current page is marked as current; previous and next say their words.",
    example: one({ component: "Pagination", page: { "@path": "/page" }, pages: 8 }, { page: 2 }),
  },
  Carousel: {
    layer: "component",
    kit: ["carousel"],
    description: "Slides side by side with previous and next buttons.",
    props: { label: s("What the slides are.", { required: true }), children: CHILDREN },
    a11y: "A region named by `label`; the buttons say previous and next and turn off at the ends.",
    named: NAME(),
    example: many([
      { id: "root", component: "Carousel", label: "Öne çıkan ürünler", children: { path: "/items", componentId: "slide" } },
      { id: "slide", component: "Card", title: { "@path": "name" }, child: "price" },
      t("price", "Fiyat", { tone: "subtle", text: { "@path": "price" } }),
    ], { items: [{ name: "Seramik kupa", price: "₺349" }, { name: "Keten örtü", price: "₺899" }, { name: "Bambu tabak", price: "₺279" }] }),
  },
  ConfirmDialog: {
    layer: "component",
    kit: ["alert-dialog"],
    description: "Asks before an action that cannot be undone. The action runs only on confirm.",
    props: { trigger, title: s("The question.", { required: true }), text: s("What happens."), confirm: s("Confirm button text.", { required: true }), cancel: s("Cancel text. Default \"Vazgeç\" / \"Cancel\"."), action: action("Runs on confirm."), destructive: { type: "boolean", description: "The confirm button is destructive (deletes, cancels)." } },
    a11y: "An alert dialog with its title and text; focus starts on cancel and returns to the trigger.",
    named: { prop: "title", why: "for the dialog's name" },
    example: one({ component: "ConfirmDialog", trigger: { label: "Siparişi iptal et", variant: "destructive-outline" }, title: "Sipariş iptal edilsin mi?", text: "Ödemeniz 3 iş günü içinde iade edilir.", confirm: "İptal et", destructive: true, action: { event: { name: "cancel_order" } } }),
  },
  Drawer: {
    layer: "component",
    kit: ["drawer", "sheet"],
    description: "Panel that slides in from the bottom (phones) or the end side (filters, cart).",
    props: { trigger, title: s("Panel title.", { required: true }), description: s("Line under the title."), child: child("Content id."), side: e(["bottom", "end"], "Default bottom.") },
    a11y: "A dialog named by `title`; focus moves in and returns to the trigger; Escape closes it.",
    named: { prop: "title", why: "for the panel's name" },
    example: many([{ id: "root", component: "Drawer", trigger: { label: "Filtreler", icon: "menu", variant: "outline" }, title: "Filtreler", description: "Sonuçlar seçtikçe güncellenir.", side: "end", child: "f" }, { id: "f", component: "Switch", label: "Yalnızca stoktakiler", value: { "@path": "/stock" } }], { stock: true }),
  },
  Popover: {
    layer: "component",
    kit: ["popover"],
    description: "Small panel next to its button, for details or a short form.",
    props: { trigger, title: s("Panel title.", { required: true }), child: child("Content id.") },
    a11y: "A dialog named by `title`; focus moves in and returns to the trigger.",
    named: { prop: "title", why: "for the panel's name" },
    example: many([{ id: "root", component: "Popover", trigger: { label: "Kargo bilgisi", icon: "info", variant: "outline" }, title: "Kargo bilgisi", child: "c" }, t("c", "Siparişler 14:00'e kadar aynı gün kargoda.")]),
  },
  Menu: {
    layer: "component",
    kit: ["dropdown-menu"],
    description: "Actions in a menu behind a button.",
    props: { trigger, items: { type: "array", required: true, description: "[{label, action, icon?, destructive?}]." } },
    a11y: "A menu button with expanded state; arrow keys move through the items.",
    example: one({
      component: "Menu",
      trigger: { label: "Sipariş işlemleri", icon: "moreHoriz", variant: "ghost" },
      items: [
        { label: "Faturayı indir", icon: "download", action: { event: { name: "invoice" } } },
        { label: "Paylaş", icon: "share", action: { event: { name: "share" } } },
        { label: "Siparişi sil", icon: "delete", destructive: true, action: { event: { name: "delete" } } },
      ],
    }),
  },
  Tooltip: {
    layer: "component",
    kit: ["tooltip"],
    description: "Icon button whose name shows as a tip on hover and focus.",
    props: { text: s("The tip; also the button's accessible name.", { required: true }), icon: s("Icon name.", { required: true }), action: action("What the button does."), variant: e(["ghost", "outline", "secondary"], "Default ghost.") },
    a11y: "The tip is the button's name, so it is read even where tips are not shown (touch).",
    named: { prop: "text", why: "for the button's name" },
    example: one({ component: "Tooltip", text: "Favorilere ekle", icon: "favorite", variant: "outline", action: { event: { name: "fav" } } }),
  },

  /* ── Data display. ── */
  AppCall: {
    layer: "component",
    kit: [],
    description: "Makes the app do something as soon as it arrives (once per id): runs one of the app's functions that may run when sent (see App functions), such as showToast. Draws nothing. Functions that change something go in a Button's action instead.",
    props: { call: { type: "object", required: true, description: "{\"@call\": function name, \"args\": {…}}; args may bind data with {\"@path\"}." } },
    a11y: "Draws nothing; what the function shows announces itself (a toast is a live region).",
    example: many([
      { id: "root", component: "Column", gap: "sm", children: ["done", "tell"] },
      t("done", "Aralık raporu hazırlandı."),
      { id: "tell", component: "AppCall", call: { "@call": "showToast", args: { title: "Rapor hazır", description: "Aralık satışları eklendi.", tone: "positive" } } },
    ]),
  },
  Decisions: {
    layer: "component",
    kit: [],
    description:
      "Holds a decision graph for this surface (@kit/decisions): inputs, decisions (FEEL expressions and DMN decision tables), rules and state machines. Other components read its values with the decide function and send it events with emit. Draws nothing. Format under Decisions below.",
    props: { graph: { type: "object", required: true, description: "{inputs, decisions, rules, machines, tests}. The component id names the module; names are unique across the surface." } },
    a11y: "Draws nothing; what it decides is shown by other components (give changing text @accessibility.live \"polite\").",
    example: many(
      [
        { id: "root", component: "Column", gap: "md", children: ["rules", "qty", "ship"] },
        {
          id: "rules",
          component: "Decisions",
          graph: {
            inputs: { adet: { type: "number", source: "/adet" } },
            decisions: {
              kargo: {
                table: {
                  hitPolicy: "FIRST",
                  inputs: [{ expression: "adet" }],
                  outputs: [{ name: "kargo" }],
                  rules: [
                    { when: [">= 3"], then: ['"Kargo bedava"'], annotation: "3 ve üstü" },
                    { when: ["-"], then: ['"Kargo bedava için " + string(3 - adet) + " ürün daha ekleyin"'] },
                  ],
                },
              },
            },
          },
        },
        { id: "qty", component: "Slider", label: "Adet", min: 1, max: 5, steps: 4, value: { "@path": "/adet" } },
        { id: "ship", component: "Text", text: { "@call": "decide", args: { name: "kargo" } }, "@accessibility": { live: "polite" } },
      ],
      { adet: 1 },
    ),
  },
  Show: {
    layer: "component",
    kit: [],
    description: "Draws `child` while `when` is true, otherwise `else` (or nothing). Usually `when` asks the decision graph: {\"@call\": \"decide\", \"args\": {\"name\": …}}.",
    props: { when: b("Condition.", { required: true }), child: child("Id drawn while true."), else: child("Id drawn while false.", false) },
    a11y: "Hidden content is not drawn at all, so assistive technology skips it too; text that appears after the user's input should be live (polite).",
    example: many(
      [
        { id: "root", component: "Column", gap: "md", children: ["rules", "corp", "which"] },
        { id: "rules", component: "Decisions", graph: { inputs: { kurumsal: { type: "boolean", source: "/kurumsal" } }, decisions: { vergiGerekli: { expression: "kurumsal = true" } } } },
        { id: "corp", component: "Switch", label: "Kurumsal fatura", value: { "@path": "/kurumsal" } },
        { id: "which", component: "Show", when: { "@call": "decide", args: { name: "vergiGerekli" } }, child: "tax", else: "personal" },
        { id: "tax", component: "TextField", label: "Vergi numarası", value: { "@path": "/vergiNo" } },
        t("personal", "Fatura adınıza kesilecek.", { "@accessibility": { live: "polite" } }),
      ],
      { kurumsal: false, vergiNo: "" },
    ),
  },
  Stat: {
    layer: "component",
    kit: ["chart"],
    description: "Key figure with change and trend (KPI).",
    props: { label: s("What the figure is.", { required: true }), value: s("The figure, formatted.", { required: true }), delta: n("Change in percent."), deltaLabel: s("Compared with: \"geçen aya göre\"."), trend: { type: "array", dynamic: true, description: "Numbers for the sparkline." } },
    a11y: "The direction is said in words, not only by the arrow and colour.",
    example: one({ component: "Stat", label: "Satış", value: "₺314 B", delta: 13.2, deltaLabel: "geçen aya göre", trend: [186, 305, 237, 273, 209, 314] }),
  },
  Sparkline: {
    layer: "component",
    kit: ["chart"],
    description: "Small trend line without axes, next to a figure or in a row.",
    props: { label: s("What the trend shows: \"Ziyaret artıyor\".", { required: true }), data: { type: "array", dynamic: true, required: true, description: "Numbers, or a binding." }, area: { type: "boolean", description: "Fills under the line." } },
    a11y: "An image named by `label`.",
    named: NAME(),
    example: many([{ id: "root", component: "Row", gap: "md", align: "center", children: ["l", "sp"] }, t("l", "Haftalık ziyaret"), { id: "sp", component: "Sparkline", label: "Haftalık ziyaret artıyor", data: [12, 18, 15, 22, 27, 31], area: true }]),
  },
  Chart: {
    layer: "component",
    kit: ["chart"],
    description: "Chart in the theme's chart colours: bar, horizontalBar, line, area, composed (bars and lines), pie, donut, radar, scatter, funnel or candles (prices).",
    props: {
      kind: e(["bar", "horizontalBar", "line", "area", "composed", "pie", "donut", "radar", "scatter", "funnel", "candles"], "Chart type.", { required: true }),
      title: s("What the chart shows.", { required: true }),
      description: s("The takeaway in one sentence."),
      data: { type: "array", dynamic: true, required: true, description: "Array of objects, or a binding to one." },
      x: { type: "string", required: true, description: "Category key (axis, slice, funnel step or radar spoke); for scatter the x number key." },
      y: { type: "string", description: "scatter: the y number key." },
      xLabel: s("Name of the x column in the screen-reader table and the scatter axis. Default: the x key."),
      yLabel: s("scatter: name of the y axis."),
      series: { type: "array", required: true, description: "[{key, label, type?: bar|line|area (composed), dashed?}], at most 5 (the theme has 5 chart colours). pie, donut and funnel use the first; candles may add lines (an average)." },
      ohlc: { type: "object", description: "candles: keys {open, high, low, close}. Default those names." },
      height: e(["sm", "md", "lg"], "Default md."),
      stacked: { type: "boolean", description: "Stack bars or areas; negative values stack down (lifecycle charts)." },
      curve: e(["smooth", "linear", "step"], "Line and area shape. Default smooth; step for order-book depth."),
      yAxis: { type: "boolean", description: "Shows the value axis. Default on for scatter and candles." },
      reference: { type: "object", description: "{value, label}: a dashed line at a value (target, average)." },
    },
    a11y: "Named by `title`; the data is also given as a table (web) or a spoken summary (native).",
    named: { prop: "title", why: "so the chart has a name" },
    example: one(
      { component: "Chart", kind: "composed", title: "Satış ve hedef", description: "Aralık'ta hedef aşıldı.", data: { "@path": "/months" }, x: "ay", series: [{ key: "satis", label: "Satış" }, { key: "hedef", label: "Hedef", type: "line", dashed: true }], yAxis: true, reference: { value: 250, label: "Yıllık ortalama" } },
      { months: MONTHS },
    ),
  },
  FunnelSteps: {
    layer: "component",
    kit: ["chart"],
    description: "Conversion steps as bars, with the share kept at each step and the largest drop marked.",
    props: { title: s("What the funnel is.", { required: true }), steps: { type: "array", dynamic: true, required: true, description: "[{label, value}] in order, or a binding." }, conversionLabel: s("Word after the percent. Default \"dönüşüm\" / \"conversion\"."), dropLabel: s("Words after the lost count. Default \"kişi ayrıldı\" / \"dropped\"."), largestDropLabel: s("Badge on the largest drop. Default \"En büyük kayıp\" / \"Largest drop\".") },
    a11y: "The title is a heading; each step is a list item that says its count, its share and how many left.",
    named: { prop: "title", why: "so the funnel has a name" },
    example: one({ component: "FunnelSteps", title: "Satın alma adımları", steps: [{ label: "Ürün sayfası", value: 12400 }, { label: "Sepet", value: 3100 }, { label: "Ödeme", value: 1480 }, { label: "Sipariş", value: 1170 }] }),
  },
  Retention: {
    layer: "component",
    kit: ["chart"],
    description: "Cohort grid: the share of each group still active after each period.",
    props: { title: s("What is retained.", { required: true }), periods: { type: "array", required: true, description: "Column titles: [\"Hafta 0\", …]." }, cohorts: { type: "array", dynamic: true, required: true, description: "[{label, size, values: [percent | null]}], or a binding." }, cohortLabel: s("First column title."), sizeLabel: s("Size column title.") },
    a11y: "The title is a heading over a table; every cell is a number, colour only repeats it.",
    named: { prop: "title", why: "so the grid has a name" },
    example: one({
      component: "Retention",
      title: "Haftalık elde tutma",
      cohortLabel: "Kurulum haftası",
      sizeLabel: "Kullanıcı",
      periods: ["Hafta 0", "Hafta 1", "Hafta 2", "Hafta 3"],
      cohorts: [
        { label: "11 Kas", size: 1385, values: [100, 45, 33, 28] },
        { label: "18 Kas", size: 1172, values: [100, 39, 29, null] },
        { label: "25 Kas", size: 1460, values: [100, 47, null, null] },
      ],
    }),
  },
};

/** Kit components an agent surface does not use, with the reason. The coverage test reads this. */
export const KIT_EXCLUDED: Record<string, string> = {
  chat: "The surface is drawn inside a chat; a chat inside it would nest conversations.",
  page: "App shell: the host app places the surface in its own page.",
  sidebar: "App navigation, owned by the host app.",
  "navigation-menu": "App navigation, owned by the host app.",
  menubar: "App menus, owned by the host app; Menu covers actions inside a surface.",
  resizable: "App layout with draggable panes; agent surfaces flow with the page.",
  "scroll-area": "Scrolling panes of an app; a horizontal List scrolls on its own and a surface scrolls with its page.",
  command: "App-wide command palette; Combobox covers search-and-pick inside a surface.",
  "context-menu": "Opens on a hidden gesture (right-click, long-press); Menu offers the same choices behind a visible button.",
  "hover-card": "Opens on hover only, which touch and keyboard users cannot do; Popover shows the same content on press.",
  toast: "Web only in Kit (parity.json). Use Alert with @accessibility.live: \"polite\" for a message that stays readable.",
};

/** Every chart case in the Kit catalog (Chart stories) and how an agent draws it. The coverage test reads this. */
export const KIT_CHART_CASES: Record<string, string> = {
  BarLine: "Chart kind bar or line",
  KPI: "Stat (and Sparkline)",
  StackedArea: "Chart kind area, stacked",
  HorizontalBar: "Chart kind horizontalBar",
  Composed: "Chart kind composed, series type line, reference",
  Pie: "Chart kind pie or donut",
  Radar: "Chart kind radar",
  Scatter: "Chart kind scatter",
  Funnel: "Chart kind funnel",
  Candles: "Chart kind candles",
  Depth: "Chart kind area, curve step",
  DropOff: "FunnelSteps",
  Retention: "Retention",
  Lifecycle: "Chart kind bar, stacked, negative values",
};
