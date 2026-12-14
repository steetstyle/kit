// The Kit catalog: the A2UI basic catalog plus Kit's foundations, primitives, components and patterns.
// One description serves three readers: the renderers (what to draw), the agent (describeKitCatalog() for its
// prompt, kitCatalogJson() for tools) and the processor (checkAccessibility() before anything is drawn).
import type { Component } from "./types.ts";

export const KIT_CATALOG_ID = "urn:kit:a2ui:catalog:v1";

/* ── Foundations: token names an agent may use. Renderers map each to a role class, never to a raw value. ── */

/** Gap and padding steps (4px grid). `form` and `page` follow density (the stack-* roles); `card` is the card inset. */
export const SPACE = ["none", "xs", "sm", "md", "lg", "xl", "2xl"] as const;
export const GAP = [...SPACE, "form", "page"] as const;
export const PADDING = [...SPACE, "card"] as const;
/** Fills. The tone fills are the soft (-subtle) ones; text on them stays readable in every theme and mode. */
export const SURFACE = ["none", "surface-1", "surface-2", "surface-3", "neutral", "brand", "positive", "warning", "negative", "info"] as const;
export const RADIUS = ["none", "sm", "md", "lg", "xl", "full"] as const;
export const TEXT_STYLE = ["display", "display-sm", "heading-lg", "heading-md", "heading-sm", "body-lg", "body-md", "label", "caption", "footnote", "code"] as const;
export const TONE = ["default", "subtle", "subtlest", "brand", "positive", "warning", "negative", "info"] as const;
export const ICON_SIZE = ["sm", "md", "lg", "xl"] as const;
export const ALIGN_TEXT = ["start", "center", "end"] as const;

export type Space = (typeof SPACE)[number];
export type Gap = (typeof GAP)[number];
export type Padding = (typeof PADDING)[number];
export type SurfaceName = (typeof SURFACE)[number] | "popover";
export type Radius = (typeof RADIUS)[number];
export type TextStyle = (typeof TEXT_STYLE)[number];
export type Tone = (typeof TONE)[number];

/**
 * Text tones that pass WCAG 2.2 on each fill (the token file's measured `pairs`). A tone that is not listed
 * falls back to `default` when drawn, so an agent cannot put unreadable text on a fill.
 */
export const TONES_ON_SURFACE: Record<SurfaceName, readonly Tone[]> = {
  none: TONE,
  "surface-1": TONE,
  "surface-2": ["default", "subtle", "subtlest", "brand", "negative"],
  "surface-3": ["default", "subtle", "subtlest"],
  popover: ["default", "subtle", "subtlest"],
  neutral: ["default", "subtle"],
  brand: ["default"],
  positive: ["default", "positive"],
  warning: ["default", "warning"],
  negative: ["default", "negative"],
  info: ["default", "info"],
};

/** The tone actually drawn: the asked tone when it is readable on the fill, otherwise `default`. */
export function readableTone(surface: SurfaceName, tone: unknown): Tone {
  const t = (TONE as readonly unknown[]).includes(tone) ? (tone as Tone) : "default";
  return TONES_ON_SURFACE[surface].includes(t) ? t : "default";
}

/** Basic catalog Text variants → Kit text styles and heading levels (the surface's top heading is level 2). */
export const BASIC_TEXT_VARIANT: Record<string, { style: TextStyle; level?: number }> = {
  h1: { style: "heading-lg", level: 2 },
  h2: { style: "heading-md", level: 3 },
  h3: { style: "heading-sm", level: 4 },
  h4: { style: "label", level: 5 },
  h5: { style: "label", level: 6 },
  caption: { style: "caption" },
  body: { style: "body-md" },
};
export const HEADING_LEVEL: Partial<Record<TextStyle, number>> = { display: 1, "display-sm": 1, "heading-lg": 2, "heading-md": 3, "heading-sm": 4 };

/* ── Component descriptions ── */

type PropType = "string" | "number" | "boolean" | "enum" | "child" | "children" | "action" | "array" | "object";
export interface PropSpec {
  type: PropType;
  values?: readonly string[];
  required?: boolean;
  /** Accepts a data binding ({"@path"}) or a function call ({"@call"}). */
  dynamic?: boolean;
  description: string;
}
export type Layer = "foundation" | "primitive" | "component" | "pattern";
export interface ComponentSpec {
  layer: Layer;
  /** Part of the A2UI basic catalog (Kit adds optional properties). */
  basic?: boolean;
  description: string;
  props: Record<string, PropSpec>;
  /** What the renderer does for assistive technology, and what the agent must give it. */
  a11y: string;
}

const s = (description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "string", dynamic: true, description, ...extra });
const e = (values: readonly string[], description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "enum", values, description, ...extra });
const n = (description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "number", dynamic: true, description, ...extra });
const b = (description: string, extra: Partial<PropSpec> = {}): PropSpec => ({ type: "boolean", dynamic: true, description, ...extra });

const LAYOUT_PROPS = {
  gap: e(GAP, "Space between children. Default sm."),
  padding: e(PADDING, "Inner space. Default none."),
  surface: e(SURFACE, "Fill. Text inside keeps a readable tone."),
  radius: e(RADIUS, "Corner radius; use with surface or border."),
  border: b("Draws the default line around the box."),
};
const TONE_PROP = e(TONE, "Text colour role. Falls back to default when it is not readable on the fill.");
const OPTIONS: PropSpec = { type: "array", required: true, description: "[{label, value}]; label may be dynamic." };

export const KIT_COMPONENTS: Record<string, ComponentSpec> = {
  // Foundations: layout and type. Everything else sits in these.
  Row: {
    layer: "foundation",
    basic: true,
    description: "Horizontal stack; wraps when it runs out of room.",
    props: { children: { type: "children", required: true, description: "Ids, or {path, componentId} for a template." }, justify: e(["start", "center", "end", "spaceBetween", "spaceAround", "spaceEvenly"], "Main axis."), align: e(["start", "center", "end", "stretch"], "Cross axis."), wrap: b("Wrap onto new lines. Default true."), ...LAYOUT_PROPS },
    a11y: "Give @accessibility.label to make it a named group.",
  },
  Column: {
    layer: "foundation",
    basic: true,
    description: "Vertical stack.",
    props: { children: { type: "children", required: true, description: "Ids, or {path, componentId} for a template." }, justify: e(["start", "center", "end", "spaceBetween"], "Main axis."), align: e(["start", "center", "end", "stretch"], "Cross axis."), ...LAYOUT_PROPS },
    a11y: "Give @accessibility.label to make it a named group; @accessibility.live announces changes.",
  },
  Text: {
    layer: "foundation",
    basic: true,
    description: "Text with a Markdown subset (bold, italic, code, links, lists, headings).",
    props: { text: s("The text.", { required: true }), variant: e(["h1", "h2", "h3", "h4", "h5", "body", "caption"], "Basic catalog style."), style: e(TEXT_STYLE, "Kit type role; wins over variant."), tone: TONE_PROP, align: e(ALIGN_TEXT, "Alignment."), level: n("Heading level 1–6 for heading styles.") },
    a11y: "Heading styles are headings for screen readers (level from `level`, else display 1, heading-lg 2, heading-md 3, heading-sm 4).",
  },
  Divider: { layer: "foundation", basic: true, description: "Separator line.", props: { axis: e(["horizontal", "vertical"], "Direction.") }, a11y: "Decorative." },

  // Primitives: the smallest pieces with meaning.
  Icon: {
    layer: "primitive",
    basic: true,
    description: "Icon by basic catalog name, or {svgPath}.",
    props: { name: s("Icon name.", { required: true }), size: e(ICON_SIZE, "Default md."), tone: TONE_PROP },
    a11y: "Decorative unless @accessibility.label is given.",
  },
  Image: {
    layer: "primitive",
    basic: true,
    description: "Image from an http(s) or data: URL.",
    props: { url: s("Image URL.", { required: true }), description: s("Alt text. \"\" marks the image decorative.", { required: true }), fit: e(["contain", "cover", "fill", "none", "scaleDown"], "Fit."), variant: e(["icon", "avatar", "smallFeature", "mediumFeature", "largeFeature", "header"], "Size.") },
    a11y: "`description` is required: the alt text, or \"\" for a decorative image.",
  },
  Badge: {
    layer: "primitive",
    description: "Short status label.",
    props: { text: s("Label.", { required: true }), tone: e(["neutral", "brand", "positive", "warning", "negative", "info"], "Default neutral."), appearance: e(["soft", "solid"], "Default soft.") },
    a11y: "Read as text; do not use colour alone to carry meaning, the text must say it.",
  },
  Avatar: {
    layer: "primitive",
    description: "Person or account picture; initials when there is no image.",
    props: { name: s("Full name.", { required: true }), url: s("Image URL."), size: e(["sm", "md", "lg"], "Default md.") },
    a11y: "Labelled with `name`.",
  },
  Spinner: { layer: "primitive", description: "Indeterminate progress.", props: { label: s("What is loading.", { required: true }) }, a11y: "A status with `label`." },
  Progress: {
    layer: "primitive",
    description: "Determinate progress bar.",
    props: { value: n("Current value.", { required: true }), max: n("Default 100."), label: s("What is measured.", { required: true }), showValue: b("Shows the percent next to the label.") },
    a11y: "A progressbar named by `label`, with its value.",
  },
  Skeleton: { layer: "primitive", description: "Loading placeholder.", props: { shape: e(["line", "block", "circle"], "Default line."), lines: { type: "number", description: "Number of lines for shape line. Default 1." } }, a11y: "Hidden from screen readers; pair with a Spinner or live text." },
  Button: {
    layer: "primitive",
    basic: true,
    description: "Action. The child is usually a Text; an Icon child makes an icon button.",
    props: {
      child: { type: "child", required: true, description: "Content id." },
      action: { type: "action", required: true, description: "{event:{name, context}} or {functionCall}." },
      variant: e(["default", "primary", "borderless", "secondary", "outline", "ghost", "destructive", "destructive-outline", "link"], "Basic names map to secondary, primary and ghost."),
      size: e(["sm", "md", "lg"], "Default md."),
      icon: s("Leading icon name."),
    },
    a11y: "An icon-only button needs @accessibility.label. @checks disable the button and their first message becomes its description.",
  },

  // Inputs (primitives with a data binding).
  TextField: {
    layer: "primitive",
    basic: true,
    description: "Text input.",
    props: { label: s("Visible label.", { required: true }), value: s("Bind with {\"@path\"}."), variant: e(["shortText", "longText", "number", "obscured"], "Kind."), placeholder: s("Example value; never the only label."), description: s("Help text under the field.") },
    a11y: "Labelled by `label`; @checks errors are announced and linked with aria-describedby.",
  },
  CheckBox: { layer: "primitive", basic: true, description: "One yes/no choice.", props: { label: s("Label.", { required: true }), value: b("Bind with {\"@path\"}.") }, a11y: "Labelled by `label`." },
  Switch: { layer: "primitive", description: "On/off setting that applies at once.", props: { label: s("Label.", { required: true }), value: b("Bind with {\"@path\"}."), description: s("Help text.") }, a11y: "A switch labelled by `label`; the description is its hint." },
  ChoicePicker: {
    layer: "primitive",
    basic: true,
    description: "Radio list, check list or chips.",
    props: { label: s("Group label.", { required: true }), options: OPTIONS, value: { type: "array", dynamic: true, description: "Selected values; bind with {\"@path\"}." }, variant: e(["mutuallyExclusive", "multipleSelection"], "Single or multiple."), displayStyle: e(["checkbox", "chips"], "Look."), filterable: b("Adds a filter field.") },
    a11y: "A group named by `label`; chips are toggle buttons with pressed state.",
  },
  Select: {
    layer: "primitive",
    description: "Single choice from a long list, in a menu.",
    props: { label: s("Label.", { required: true }), options: OPTIONS, value: s("Selected value; bind with {\"@path\"}."), placeholder: s("Shown when nothing is chosen.") },
    a11y: "A combobox labelled by `label`.",
  },
  Slider: { layer: "primitive", basic: true, description: "Number in a range.", props: { label: s("Label.", { required: true }), value: n("Bind with {\"@path\"}."), min: { type: "number", description: "Default 0." }, max: { type: "number", description: "Default 100." }, steps: { type: "number", description: "Intervals between min and max." } }, a11y: "A slider named by `label`; arrow keys change it." },
  DateTimeInput: { layer: "primitive", basic: true, description: "Date and/or time.", props: { label: s("Label.", { required: true }), value: s("ISO date/time; bind with {\"@path\"}."), enableDate: b("Date part. Default true."), enableTime: b("Time part.") }, a11y: "Each part is labelled." },

  // Components: composed pieces.
  Card: {
    layer: "component",
    basic: true,
    description: "Raised box. Optional header with title and description.",
    props: { child: { type: "child", required: true, description: "Content id." }, title: s("Header title (a heading)."), description: s("Header text."), footer: { type: "child", description: "Footer id (usually a Row of Buttons)." }, padding: e(PADDING, "Content inset. Default card.") },
    a11y: "The title is a heading; give it when the card is a section.",
  },
  Tabs: { layer: "component", basic: true, description: "Tabbed panels.", props: { tabs: { type: "array", required: true, description: "[{title, child}]." } }, a11y: "Tablist with arrow-key navigation." },
  Modal: { layer: "component", basic: true, description: "Dialog opened by its trigger.", props: { trigger: { type: "child", required: true, description: "Trigger id (a Button)." }, content: { type: "child", required: true, description: "Content id." } }, a11y: "@accessibility.label is the dialog title (required). Focus moves in and returns to the trigger." },
  List: { layer: "component", basic: true, description: "List of items, vertical or horizontal (scrolls).", props: { children: { type: "children", required: true, description: "Ids or a template." }, direction: e(["vertical", "horizontal"], "Default vertical."), align: e(["start", "center", "end", "stretch"], "Cross axis."), gap: e(GAP, "Default sm.") }, a11y: "A list; give @accessibility.label." },
  Alert: {
    layer: "component",
    description: "Message box with a tone icon.",
    props: { tone: e(["neutral", "info", "positive", "warning", "negative"], "Default neutral."), title: s("Bold first line."), text: s("Body text.", { required: true }), action: { type: "child", description: "Button id on the right." } },
    a11y: "warning and negative are alerts (announced at once); the others are status messages.",
  },
  Accordion: {
    layer: "component",
    description: "Sections that open and close.",
    props: { items: { type: "array", required: true, description: "[{title, child}]." }, multiple: { type: "boolean", description: "Several open at once." }, open: { type: "array", description: "Indexes open at first." } },
    a11y: "Each title is a button with expanded state inside a heading.",
  },
  Item: {
    layer: "component",
    description: "List row: icon or avatar, title, description, trailing content. With an action it is pressable.",
    props: { title: s("Title.", { required: true }), description: s("Second line."), icon: s("Leading icon name."), avatar: s("Leading avatar name (initials)."), trailing: { type: "child", description: "Id on the right (Badge, Text, Button)." }, action: { type: "action", description: "Makes the row a button." }, variant: e(["default", "outline", "muted"], "Look.") },
    a11y: "A pressable row is one button named by its title and description.",
  },
  Empty: { layer: "component", description: "Empty or zero state.", props: { icon: s("Icon name."), title: s("Title.", { required: true }), text: s("Explanation."), action: { type: "child", description: "Button id." } }, a11y: "The title is a heading." },
  Table: {
    layer: "component",
    description: "Data table with sortable columns.",
    props: {
      caption: s("What the table shows.", { required: true }),
      columns: { type: "array", required: true, description: "[{key, label, align?: start|end}]." },
      rows: { type: "array", dynamic: true, required: true, description: "Array of objects, or a binding to one." },
      pageSize: { type: "number", description: "Rows per page." },
    },
    a11y: "Named by `caption`; headers are sort buttons that say their order.",
  },
  KeyValue: {
    layer: "component",
    description: "Label / value pairs (order summary, details).",
    props: { items: { type: "array", required: true, description: "[{label, value}]; both may be dynamic." }, columns: e(["1", "2"], "Default 1.") },
    a11y: "A description list: each value is read with its label.",
  },
  Stat: {
    layer: "component",
    description: "Key figure with change and trend.",
    props: { label: s("What the figure is.", { required: true }), value: s("The figure, formatted.", { required: true }), delta: n("Change in percent."), deltaLabel: s("Compared with: \"geçen aya göre\"."), trend: { type: "array", dynamic: true, description: "Numbers for the sparkline." } },
    a11y: "The direction is said in words, not only by the arrow and colour.",
  },
  Chart: {
    layer: "component",
    description: "Bar, line, area, pie or donut chart in the theme's chart colours.",
    props: {
      kind: e(["bar", "line", "area", "pie", "donut"], "Chart type.", { required: true }),
      title: s("What the chart shows.", { required: true }),
      description: s("The takeaway in one sentence."),
      data: { type: "array", dynamic: true, required: true, description: "Array of objects, or a binding to one." },
      x: { type: "string", required: true, description: "Category key (x axis, or slice name for pie)." },
      xLabel: s("Name of the category column in the screen-reader table. Default: the x key."),
      series: { type: "array", required: true, description: "[{key, label}], at most 5 (the theme has 5 chart colours); pie and donut use the first." },
      height: e(["sm", "md", "lg"], "Default md."),
      stacked: { type: "boolean", description: "Stack bars or areas." },
    },
    a11y: "Named by `title`; the data is also given as a table for screen readers.",
  },
};

/* ── Patterns: compositions the agent can copy and fill. Each one is a valid component list. ── */

export interface Pattern {
  description: string;
  components: Component[];
  dataModel?: Record<string, unknown>;
}

export const KIT_PATTERNS: Record<string, Pattern> = {
  form: {
    description: "Form with labelled fields, inline checks and a primary submit that stays disabled until the checks pass.",
    components: [
      { id: "root", component: "Card", title: "İletişim bilgileri", description: "Siparişiniz bu adrese gönderilir.", child: "fields", footer: "actions" },
      { id: "fields", component: "Column", gap: "form", children: ["name", "email", "city", "terms"] },
      { id: "name", component: "TextField", label: "Ad soyad", value: { "@path": "/form/name" }, "@checks": [{ condition: { "@call": "required", args: { value: { "@path": "/form/name" } } }, message: "Ad soyad gerekli." }] },
      { id: "email", component: "TextField", label: "E-posta", value: { "@path": "/form/email" }, "@checks": [{ condition: { "@call": "email", args: { value: { "@path": "/form/email" } } }, message: "Geçerli bir e-posta girin." }] },
      { id: "city", component: "Select", label: "Şehir", placeholder: "Seçin", value: { "@path": "/form/city" }, options: [{ label: "İstanbul", value: "ist" }, { label: "İzmir", value: "izm" }, { label: "Çanakkale", value: "cnk" }] },
      { id: "terms", component: "Switch", label: "Kampanya e-postalarını al", value: { "@path": "/form/news" } },
      { id: "actions", component: "Row", justify: "end", children: ["submit"] },
      { id: "submit", component: "Button", variant: "primary", child: "submit_t", action: { event: { name: "save_contact", context: { form: { "@path": "/form" } } } }, "@checks": [{ condition: { "@call": "and", args: { values: [{ "@call": "required", args: { value: { "@path": "/form/name" } } }, { "@call": "email", args: { value: { "@path": "/form/email" } } }] } }, message: "Önce zorunlu alanları doldurun." }] },
      { id: "submit_t", component: "Text", text: "Kaydet" },
    ],
    dataModel: { form: { name: "", email: "", city: "", news: false } },
  },
  summary: {
    description: "Order or booking summary: status badge, label/value pairs, a note and actions.",
    components: [
      { id: "root", component: "Card", title: "Sipariş #1042", child: "body", footer: "actions" },
      { id: "body", component: "Column", gap: "md", children: ["status", "pairs", "note"] },
      { id: "status", component: "Badge", text: "Kargoda", tone: "info" },
      { id: "pairs", component: "KeyValue", items: [{ label: "Ürün", value: "Seramik kupa (2 adet)" }, { label: "Teslimat", value: "Perşembe, 18 Aralık" }, { label: "Toplam", value: "₺1.249,90" }] },
      { id: "note", component: "Alert", tone: "info", text: "Kargo şirketi teslimattan önce SMS gönderir." },
      { id: "actions", component: "Row", justify: "end", children: ["track"] },
      { id: "track", component: "Button", variant: "primary", child: "track_t", action: { event: { name: "track_order", context: { order: "1042" } } } },
      { id: "track_t", component: "Text", text: "Kargoyu izle" },
    ],
  },
  dashboard: {
    description: "Key figures in a row, then a chart and a table.",
    components: [
      { id: "root", component: "Column", gap: "lg", children: ["title", "stats", "chart", "table"] },
      { id: "title", component: "Text", style: "heading-md", text: "Aralık özeti" },
      { id: "stats", component: "Row", gap: "md", children: ["s1", "s2"] },
      { id: "s1", component: "Stat", weight: 1, label: "Satış", value: "₺309 B", delta: 13.2, deltaLabel: "geçen aya göre", trend: [142, 186, 305, 237, 273, 309] },
      { id: "s2", component: "Stat", weight: 1, label: "İade oranı", value: "%10,7", delta: -1.4, deltaLabel: "geçen aya göre" },
      { id: "chart", component: "Chart", kind: "bar", title: "Aylık satış ve iade", description: "Aralık satışları yılın en yükseği.", data: { "@path": "/months" }, x: "ay", series: [{ key: "satis", label: "Satış" }, { key: "iade", label: "İade" }] },
      { id: "table", component: "Table", caption: "Aylık satış ve iade", columns: [{ key: "ay", label: "Ay" }, { key: "satis", label: "Satış", align: "end" }, { key: "iade", label: "İade", align: "end" }], rows: { "@path": "/months" } },
    ],
    dataModel: {
      months: [
        { ay: "Ekim", satis: 237, iade: 35 },
        { ay: "Kasım", satis: 273, iade: 28 },
        { ay: "Aralık", satis: 309, iade: 33 },
      ],
    },
  },
  list: {
    description: "Settings or results list: pressable rows with trailing badges, inside a named list.",
    components: [
      { id: "root", component: "List", "@accessibility": { label: "Bildirimler" }, gap: "xs", children: ["i1", "i2", "i3"] },
      { id: "i1", component: "Item", icon: "mail", title: "E-posta", description: "Günlük özet, 09:00", trailing: "b1", action: { event: { name: "open_setting", context: { id: "mail" } } } },
      { id: "b1", component: "Badge", text: "Açık", tone: "positive" },
      { id: "i2", component: "Item", icon: "notifications", title: "Anlık bildirim", description: "Yalnızca önemli olanlar", trailing: "b2", action: { event: { name: "open_setting", context: { id: "push" } } } },
      { id: "b2", component: "Badge", text: "Kapalı" },
      { id: "i3", component: "Item", avatar: "Çağla Öztürk", title: "Çağla Öztürk", description: "Ekip yöneticisi", action: { event: { name: "open_person", context: { id: "cagla" } } } },
    ],
  },
  empty: {
    description: "Empty state with one way forward.",
    components: [
      { id: "root", component: "Empty", icon: "search", title: "Sonuç bulunamadı", text: "Başka bir kelimeyle ya da daha az filtreyle deneyin.", action: "clear" },
      { id: "clear", component: "Button", variant: "outline", child: "clear_t", action: { event: { name: "clear_filters" } } },
      { id: "clear_t", component: "Text", text: "Filtreleri temizle" },
    ],
  },
  notice: {
    description: "Tinted section: a soft fill with a heading, text and an action. Text tones follow the fill.",
    components: [
      { id: "root", component: "Column", surface: "brand", radius: "lg", padding: "lg", gap: "sm", children: ["h", "p", "go"] },
      { id: "h", component: "Text", style: "heading-sm", level: 3, text: "Yeni: ekip planı" },
      { id: "p", component: "Text", tone: "subtle", text: "Projeleri ekibinizle paylaşın, çıktıları birlikte düzenleyin." },
      { id: "go", component: "Button", variant: "primary", child: "go_t", action: { event: { name: "upgrade" } } },
      { id: "go_t", component: "Text", text: "Planı incele" },
    ],
  },
};

/* ── Accessibility checks: run on every component an agent sends; failures go back as errors. ── */

const has = (v: unknown) => v !== undefined && v !== null && !(typeof v === "string" && v.trim() === "");
const LABELLED_INPUTS = ["TextField", "CheckBox", "Switch", "ChoicePicker", "Select", "Slider", "DateTimeInput"];

/** Problems that would leave the component unusable with a screen reader or keyboard. `get` looks up other components. */
export function checkAccessibility(c: Component, get: (id: string) => Component | undefined): string[] {
  const named = has(c["@accessibility"]?.label);
  const out: string[] = [];
  const need = (prop: string, why: string) => {
    if (!has(c[prop]) && !named) out.push(`${c.component} "${c.id}" needs "${prop}" ${why}.`);
  };
  if (LABELLED_INPUTS.includes(c.component)) need("label", "so the field has a name");
  switch (c.component) {
    case "Image":
      if (c.description === undefined && !named) out.push(`Image "${c.id}" needs "description" (alt text, or "" when it is decorative).`);
      break;
    case "Button": {
      const child = typeof c.child === "string" ? get(c.child) : undefined;
      if (child && child.component !== "Text" && !named && !hasText(child, get)) out.push(`Button "${c.id}" has no text; add @accessibility.label.`);
      break;
    }
    case "Modal":
      if (!named) out.push(`Modal "${c.id}" needs @accessibility.label (the dialog title).`);
      break;
    case "Chart":
      need("title", "so the chart has a name");
      break;
    case "Table":
      need("caption", "so the table has a name");
      break;
    case "Progress":
    case "Spinner":
      need("label", "to say what is loading");
      break;
    case "Avatar":
      need("name", "for its label");
      break;
    case "Item": {
      need("title", "for its name");
      const trailing = typeof c.trailing === "string" ? get(c.trailing) : undefined;
      if (c.action && trailing && ["Button", "Switch", "CheckBox", "Select", "TextField"].includes(trailing.component))
        out.push(`Item "${c.id}" is pressable and its trailing "${trailing.id}" is a control too; nested controls cannot be reached. Drop the Item action or use a Badge / Text.`);
      break;
    }
    case "Tabs":
      if (Array.isArray(c.tabs) && (c.tabs as { title?: unknown }[]).some((t) => !has(t.title))) out.push(`Tabs "${c.id}" has a tab without a title.`);
      break;
  }
  return out;
}

/** True when a subtree has some Text: a Row with an Icon and a Text still names its Button. */
function hasText(c: Component, get: (id: string) => Component | undefined, depth = 0): boolean {
  if (depth > 8) return false;
  if (c.component === "Text") return true;
  const ids = [c.child, ...(Array.isArray(c.children) ? c.children : [])].filter((x): x is string => typeof x === "string");
  return ids.some((id) => {
    const k = get(id);
    return k ? hasText(k, get, depth + 1) : true; // not arrived yet: do not report while streaming
  });
}

/* ── What the agent reads ── */

/** The catalog as JSON: hand it to a model as a tool description or schema source. */
export function kitCatalogJson() {
  return {
    catalogId: KIT_CATALOG_ID,
    extends: "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json",
    foundations: { gap: GAP, padding: PADDING, surface: SURFACE, radius: RADIUS, textStyle: TEXT_STYLE, tone: TONE, iconSize: ICON_SIZE, tonesOnSurface: TONES_ON_SURFACE },
    components: KIT_COMPONENTS,
    patterns: Object.fromEntries(Object.entries(KIT_PATTERNS).map(([k, p]) => [k, p.description])),
  };
}

const LAYER_TITLE: Record<Layer, string> = { foundation: "Foundations", primitive: "Primitives", component: "Components", pattern: "Patterns" };

/** The catalog as compact text for an agent's system prompt. */
export function describeKitCatalog(options: { patterns?: boolean } = {}): string {
  const lines = [
    `A2UI catalog ${KIT_CATALOG_ID} (the basic catalog plus Kit). Create surfaces with "catalogId": "${KIT_CATALOG_ID}".`,
    "Use token names, never colours or pixel values. Every component takes `weight` (flex share in a Row) and `@accessibility` {label, description, live}.",
    "",
    "Tokens:",
    `- gap: ${GAP.join(", ")}`,
    `- padding: ${PADDING.join(", ")}`,
    `- surface: ${SURFACE.join(", ")} (tone fills are soft; text tones that are not readable on a fill fall back to default)`,
    `- radius: ${RADIUS.join(", ")}`,
    `- text style: ${TEXT_STYLE.join(", ")}`,
    `- tone: ${TONE.join(", ")}`,
    "",
  ];
  for (const layer of ["foundation", "primitive", "component"] as const) {
    lines.push(`${LAYER_TITLE[layer]}:`);
    for (const [name, spec] of Object.entries(KIT_COMPONENTS)) {
      if (spec.layer !== layer) continue;
      const props = Object.entries(spec.props)
        .map(([k, p]) => `${k}${p.required ? "*" : ""}${p.values ? `(${p.values.join("|")})` : ""}`)
        .join(", ");
      lines.push(`- ${name}: ${spec.description} Props: ${props}. A11y: ${spec.a11y}`);
    }
    lines.push("");
  }
  lines.push("Accessibility rules (the renderer reports a VALIDATION_FAILED error when one is broken):");
  lines.push("- Every input, Chart, Table, Progress, Spinner and Modal has a name; an icon-only Button has @accessibility.label.");
  lines.push("- Images have `description`; \"\" marks a decorative one.");
  lines.push("- Meaning is never carried by colour alone: Badge and Stat say it in words.");
  lines.push("- Use heading styles for section titles, in order; use @accessibility.live: \"polite\" on text that changes after an action.");
  if (options.patterns !== false) {
    lines.push("", `${LAYER_TITLE.pattern} (copy and fill):`);
    for (const [name, p] of Object.entries(KIT_PATTERNS)) lines.push(`- ${name}: ${p.description}\n  ${JSON.stringify(p.components)}`);
  }
  return lines.join("\n");
}
