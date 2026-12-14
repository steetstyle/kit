import type { ReactNode } from "react";

/**
 * One list of components and their cases for web (Storybook) and native (the Expo catalog).
 * Both platforms implement every case under the same name; `web` lists cases or components that only exist on the web
 * (see parity.json for the reasons). Case names are short: one or two words.
 */
export const GROUPS = ["Primitives", "Forms", "Overlays", "Navigation", "Data", "Feedback", "Layout"] as const;
export type Group = (typeof GROUPS)[number];

interface Entry {
  title: string;
  group: Group;
  cases: readonly string[];
  /** Cases only on the web. */
  webCases?: readonly string[];
  /** The whole component is web-only. */
  webOnly?: true;
}

export const CATALOG = {
  // Primitives
  "aspect-ratio": { title: "Aspect ratio", group: "Primitives", cases: ["Wide", "Square"] },
  avatar: { title: "Avatar", group: "Primitives", cases: ["Sizes", "Fallback"] },
  badge: { title: "Badge", group: "Primitives", cases: ["Soft", "Solid", "Outline"] },
  button: { title: "Button", group: "Primitives", cases: ["Variants", "Sizes", "Icon", "States"], webCases: ["AsLink"] },
  kbd: { title: "Kbd", group: "Primitives", cases: ["Keys", "Shortcut"], webOnly: true },
  progress: { title: "Progress", group: "Primitives", cases: ["Values", "Live"] },
  separator: { title: "Separator", group: "Primitives", cases: ["Horizontal", "Vertical"] },
  skeleton: { title: "Skeleton", group: "Primitives", cases: ["Lines", "Card"] },
  spinner: { title: "Spinner", group: "Primitives", cases: ["Default", "Button"] },
  // Forms
  label: { title: "Label", group: "Forms", cases: ["Text", "Control"] },
  input: { title: "Input", group: "Forms", cases: ["Default", "Invalid", "Disabled"] },
  textarea: { title: "Textarea", group: "Forms", cases: ["Default", "Disabled"] },
  field: { title: "Field", group: "Forms", cases: ["Description", "Error", "Required"] },
  checkbox: { title: "Checkbox", group: "Forms", cases: ["States", "Indeterminate", "Disabled"] },
  "radio-group": { title: "Radio group", group: "Forms", cases: ["Vertical", "Horizontal", "Disabled"] },
  switch: { title: "Switch", group: "Forms", cases: ["States", "Disabled"] },
  select: { title: "Select", group: "Forms", cases: ["Default", "Placeholder", "Invalid", "Disabled"] },
  slider: { title: "Slider", group: "Forms", cases: ["Single", "Range", "Disabled"] },
  toggle: { title: "Toggle", group: "Forms", cases: ["Variants", "Sizes", "Disabled"] },
  "toggle-group": { title: "Toggle group", group: "Forms", cases: ["Single", "Multiple", "Disabled"] },
  "input-group": { title: "Input group", group: "Forms", cases: ["Icon", "Text", "Button", "Disabled"] },
  "input-otp": { title: "Input OTP", group: "Forms", cases: ["Digits", "Invalid", "Disabled"] },
  combobox: { title: "Combobox", group: "Forms", cases: ["Default", "Invalid", "Disabled"] },
  calendar: { title: "Calendar", group: "Forms", cases: ["Single", "Range", "Limited"] },
  "date-picker": { title: "Date picker", group: "Forms", cases: ["Default", "Invalid", "Disabled"] },
  // Overlays
  dialog: { title: "Dialog", group: "Overlays", cases: ["Confirm", "Form"] },
  "alert-dialog": { title: "Alert dialog", group: "Overlays", cases: ["Destructive", "Neutral"] },
  drawer: { title: "Drawer", group: "Overlays", cases: ["Bottom", "Side"] },
  sheet: { title: "Sheet", group: "Overlays", cases: ["Right", "Bottom"], webOnly: true },
  popover: { title: "Popover", group: "Overlays", cases: ["Text", "Form"] },
  "hover-card": { title: "Hover card", group: "Overlays", cases: ["Profile"] },
  tooltip: { title: "Tooltip", group: "Overlays", cases: ["Text", "Icon"], webOnly: true },
  "dropdown-menu": { title: "Dropdown menu", group: "Overlays", cases: ["Actions", "Checkboxes", "Radio", "Submenu"] },
  "context-menu": { title: "Context menu", group: "Overlays", cases: ["Actions", "Checkboxes"] },
  menubar: { title: "Menubar", group: "Overlays", cases: ["Menus", "Checkboxes"] },
  command: { title: "Command", group: "Overlays", cases: ["Inline", "Dialog"] },
  // Navigation
  breadcrumb: { title: "Breadcrumb", group: "Navigation", cases: ["Basic", "Collapsed"] },
  "navigation-menu": { title: "Navigation menu", group: "Navigation", cases: ["Menu"] },
  pagination: { title: "Pagination", group: "Navigation", cases: ["Pages", "Ellipsis"] },
  tabs: { title: "Tabs", group: "Navigation", cases: ["Pill", "Line"] },
  sidebar: { title: "Sidebar", group: "Navigation", cases: ["Menu"] },
  // Feedback
  alert: { title: "Alert", group: "Feedback", cases: ["Tones", "Action"] },
  empty: { title: "Empty", group: "Feedback", cases: ["Action", "Search"] },
  toast: { title: "Toast", group: "Feedback", cases: ["Tones"], webOnly: true },
  // Layout
  accordion: { title: "Accordion", group: "Layout", cases: ["Single", "Multiple"] },
  collapsible: { title: "Collapsible", group: "Layout", cases: ["Basic"] },
  resizable: { title: "Resizable", group: "Layout", cases: ["Split", "Nested"] },
  "scroll-area": { title: "Scroll area", group: "Layout", cases: ["Vertical", "Horizontal"] },
  page: { title: "Page", group: "Layout", cases: ["Layout"] },
  "button-group": { title: "Button group", group: "Layout", cases: ["Actions", "Vertical"] },
  // Data
  card: { title: "Card", group: "Data", cases: ["Basic", "Actions"] },
  item: { title: "Item", group: "Data", cases: ["Variants", "Link"] },
  table: { title: "Table", group: "Data", cases: ["Basic"], webOnly: true },
  "data-table": { title: "Data table", group: "Data", cases: ["Sortable", "Empty"] },
  carousel: { title: "Carousel", group: "Data", cases: ["Basic"] },
  chart: {
    title: "Chart",
    group: "Data",
    cases: ["BarLine", "KPI", "StackedArea", "HorizontalBar", "Composed", "Pie", "Radar", "Scatter", "Funnel", "Candles", "Depth", "DropOff", "Retention", "Lifecycle"],
  },
  chat: { title: "Chat", group: "Data", cases: ["Messages", "Composer", "Attachment", "NewChat"] },
} as const satisfies Record<string, Entry>;

export type ComponentId = keyof typeof CATALOG;
type Def<I extends ComponentId> = (typeof CATALOG)[I];
type WebCases<I extends ComponentId> = Def<I> extends { webCases: readonly (infer W extends string)[] } ? W : never;
export type SharedIds = { [I in ComponentId]: Def<I> extends { webOnly: true } ? never : I }[ComponentId];

/** A case renders on its own; Overview stacks every case of a component. */
export type Render = () => ReactNode;
export type NativeCases<I extends SharedIds> = { readonly [K in Def<I>["cases"][number]]: Render };
export type WebCaseSet<I extends ComponentId> = { readonly [K in Def<I>["cases"][number] | WebCases<I>]: Render };

export const caseNames = (id: ComponentId, platform: "web" | "native"): string[] => {
  const d: Entry = CATALOG[id];
  return platform === "web" ? [...d.cases, ...(d.webCases ?? [])] : [...d.cases];
};

/** "AsLink" → "As Link", as Storybook names a story. */
export const caseLabel = (key: string) => key.replace(/([a-z0-9])([A-Z])/g, "$1 $2");

export const componentsIn = (group: Group, platform: "web" | "native") =>
  (Object.keys(CATALOG) as ComponentId[]).filter((id) => {
    const d: Entry = CATALOG[id];
    return d.group === group && (platform === "web" || !d.webOnly);
  });
