// The Kit catalog: the A2UI basic catalog plus Kit's foundations, primitives, components and patterns.
// One description serves every reader: the renderers (what to draw), the agent (describeKitCatalog() for its
// prompt, kitCatalogJson() for tools), the processor (checkAccessibility() before anything is drawn), and the
// stories, app gallery and tests (each component's example). See kit-components.ts.
import type { Component } from "./types.ts";
import { GAP, ICON_SIZE, PADDING, RADIUS, SURFACE, TEXT_STYLE, TONE, TONES_ON_SURFACE } from "./kit-foundations.ts";
import { KIT_COMPONENTS, type Layer, type PropSpec } from "./kit-components.ts";
import { describeAppFunctions, KIT_APP_FUNCTIONS, type AppFunctionSpec } from "./app-functions.ts";
import { decisionGraphSchema } from "@kit/decisions";
import { DECISION_AGENT_FUNCTIONS, describeDecisions } from "./decisions.ts";
import { describeAppComponents, type AppComponentSpec } from "./app-components.ts";

export * from "./kit-foundations.ts";
export * from "./kit-components.ts";

export const KIT_CATALOG_ID = "urn:kit:a2ui:catalog:v1";

/* ── Patterns: compositions the agent can copy and fill. Each one is a valid component list. ── */

export interface Pattern {
  description: string;
  components: Component[];
  dataModel?: Record<string, unknown>;
  /** Kit patterns and screens (Storybook stories/patterns and stories/screens, by file name) this one stands for. */
  kit?: readonly string[];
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
  dialogForm: {
    description: "A button that opens a dialog with a short form (create or edit something); the dialog's submit stays disabled until the checks pass.",
    kit: ["scheduled-task-dialog"],
    components: [
      { id: "root", component: "Modal", "@accessibility": { label: "Yeni görev" }, trigger: "open", content: "form" },
      { id: "open", component: "Button", variant: "outline", icon: "add", child: "open_t", action: { event: { name: "open_task" } } },
      { id: "open_t", component: "Text", text: "Yeni görev" },
      { id: "form", component: "Column", gap: "form", children: ["name", "steps", "when", "time", "actions"] },
      { id: "name", component: "TextField", label: "Ad", value: { "@path": "/task/name" }, "@checks": [{ condition: { "@call": "required", args: { value: { "@path": "/task/name" } } }, message: "Görevin adını yazın." }] },
      { id: "steps", component: "TextField", label: "Talimatlar", variant: "longText", value: { "@path": "/task/steps" } },
      { id: "when", component: "Select", label: "Sıklık", value: { "@path": "/task/when" }, options: [{ label: "Günlük", value: "daily" }, { label: "Hafta içi", value: "weekdays" }, { label: "Haftalık", value: "weekly" }] },
      { id: "time", component: "DateTimeInput", label: "Saat", enableDate: false, enableTime: true, value: { "@path": "/task/time" } },
      { id: "actions", component: "Row", justify: "end", children: ["create"] },
      { id: "create", component: "Button", variant: "primary", child: "create_t", action: { event: { name: "create_task", context: { task: { "@path": "/task" } } } }, "@checks": [{ condition: { "@call": "required", args: { value: { "@path": "/task/name" } } }, message: "Görevin adını yazın." }] },
      { id: "create_t", component: "Text", text: "Oluştur" },
    ],
    dataModel: { task: { name: "Sabah özeti", steps: "Dünkü siparişleri ve iadeleri özetle.", when: "weekdays", time: "09:00" } },
  },
};

/** Kit patterns and screens an agent does not draw, with the reason. A new story in stories/patterns or stories/screens fails the coverage test until a pattern names it in `kit` or it is listed here. */
export const KIT_PATTERNS_EXCLUDED: Record<string, string> = {
  a2ui: "The A2UI stories themselves.",
  assistant: "Whole app screens (sidebar, chat, pages). An agent draws inside a conversation; the list, summary and dashboard patterns cover the parts it may draw.",
  "prompt-box": "The message box belongs to the chat app: an agent answers through it and does not draw it.",
  "search-dialog": "A command palette is app navigation (⌘K) over the app's own data, like Command, which is excluded too.",
  "sign-in": "Signing in belongs to the app. An agent must not ask for a password in a surface it draws.",
};

/* ── Accessibility checks: run on every component an agent sends; failures go back as errors. ── */

const has = (v: unknown) => v !== undefined && v !== null && !(typeof v === "string" && v.trim() === "");

/** Problems that would leave the component unusable with a screen reader or keyboard. `get` looks up other components. */
export function checkAccessibility(c: Component, get: (id: string) => Component | undefined, appComponents?: Record<string, AppComponentSpec>): string[] {
  const named = has(c["@accessibility"]?.label);
  const out: string[] = [];
  const spec: { named?: AppComponentSpec["named"]; props: Record<string, PropSpec> } | undefined = appComponents?.[c.component] ?? KIT_COMPONENTS[c.component];
  if (spec?.named && !has(c[spec.named.prop]) && !named) out.push(`${c.component} "${c.id}" needs "${spec.named.prop}" ${spec.named.why}.`);
  // Overlays draw their own trigger button, which takes its name from trigger.label.
  for (const [prop, p] of Object.entries(spec?.props ?? {})) {
    if (p.type === "trigger" && !has((c[prop] as { label?: unknown } | undefined)?.label)) out.push(`${c.component} "${c.id}" needs "${prop}.label" so its button has a name.`);
  }
  const unnamedEntries = (list: unknown, key: string) => Array.isArray(list) && (list as Record<string, unknown>[]).some((x) => !has(x?.[key]));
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
    case "Item": {
      const trailing = typeof c.trailing === "string" ? get(c.trailing) : undefined;
      if (c.action && trailing && ["Button", "Switch", "CheckBox", "Select", "TextField", "Toggle", "Menu"].includes(trailing.component))
        out.push(`Item "${c.id}" is pressable and its trailing "${trailing.id}" is a control too; nested controls cannot be reached. Drop the Item action or use a Badge / Text.`);
      break;
    }
    case "Tabs":
      if (unnamedEntries(c.tabs, "title")) out.push(`Tabs "${c.id}" has a tab without a title.`);
      break;
    case "Accordion":
      if (unnamedEntries(c.items, "title")) out.push(`Accordion "${c.id}" has a section without a title.`);
      break;
    case "Breadcrumb":
    case "Menu":
    case "ButtonGroup":
      if (unnamedEntries(c.items, "label")) out.push(`${c.component} "${c.id}" has an item without a label.`);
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
export function kitCatalogJson(options: { appFunctions?: Record<string, AppFunctionSpec>; appComponents?: Record<string, AppComponentSpec> } = {}) {
  return {
    catalogId: KIT_CATALOG_ID,
    extends: "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json",
    foundations: { gap: GAP, padding: PADDING, surface: SURFACE, radius: RADIUS, textStyle: TEXT_STYLE, tone: TONE, iconSize: ICON_SIZE, tonesOnSurface: TONES_ON_SURFACE },
    components: KIT_COMPONENTS,
    patterns: Object.fromEntries(Object.entries(KIT_PATTERNS).map(([k, p]) => [k, p.description])),
    appComponents: options.appComponents ?? {},
    appFunctions: Object.fromEntries(Object.entries(options.appFunctions ?? KIT_APP_FUNCTIONS).map(([k, f]) => [k, { description: f.description, args: f.args, when: f.when }])),
    functions: {
      decide: { description: "Value of an input or decision of the surface's decision graph.", args: { name: "string", inputs: "object, optional" }, allowedCallers: "rendererOnly" },
      emit: { description: "Sends an event to the decision graph (from a Button's action or an AppCall).", args: { event: "string", data: "any, optional" }, allowedCallers: "rendererOnly" },
      ...Object.fromEntries(Object.entries(DECISION_AGENT_FUNCTIONS).map(([k, f]) => [k, { description: f.description, args: f.args, allowedCallers: "agentOnly" }])),
    },
    decisionGraph: decisionGraphSchema,
  };
}

const LAYER_TITLE: Record<Layer, string> = { foundation: "Foundations", primitive: "Primitives", component: "Components", pattern: "Patterns" };

/**
 * The catalog as prompt text for an agent. Pass what the app registered (useA2uiCatalogText() does it for you, or
 * processor.getAppFunctions() / getAppComponents()) so the agent sees exactly this app: its own components and the
 * functions that work here. Without them it sees Kit's component set and Kit's function list.
 */
export function describeKitCatalog(options: { patterns?: boolean; appFunctions?: Record<string, AppFunctionSpec>; appComponents?: Record<string, AppComponentSpec> } = {}): string {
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
  const own = options.appComponents ?? {};
  if (Object.keys(own).length) {
    lines.push("", "App components (this app's own; use them like the others, with the same accessibility rules):");
    lines.push(describeAppComponents(own));
  }
  const fns = options.appFunctions ?? KIT_APP_FUNCTIONS;
  if (Object.keys(fns).length) {
    lines.push("", "App functions (make the app do what no component draws). Call one from a Button's action, {\"functionCall\": {\"@call\": name, \"args\": {…}}}, or, if it runs when sent, with an AppCall component:");
    lines.push(describeAppFunctions(fns));
  }
  lines.push("", describeDecisions());
  if (options.patterns !== false) {
    lines.push("", `${LAYER_TITLE.pattern} (copy and fill):`);
    for (const [name, p] of Object.entries(KIT_PATTERNS)) lines.push(`- ${name}: ${p.description}\n  ${JSON.stringify(p.components)}`);
  }
  return lines.join("\n");
}
