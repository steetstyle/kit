# A2UI: agent-drawn UI

`@kit/a2ui` renders [A2UI](https://a2ui.org) (Agent to UI) messages with Kit components: `@kit/ui` on web, `@kit/ui-native` on iOS, Android and react-native-web. An agent sends JSON that describes a surface (components and a data model); the renderer draws it with the theme's tokens, keeps the inputs bound to the data model, and sends the user's actions back.

Protocol: **v1.0** (current). v0.9 / v0.9.1 messages are accepted and converted on arrival (`{path}` → `{"@path"}`, `{call}` → `{"@call"}`, `checks` → `@checks`). Catalog: the basic catalog (`https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json`; the v0.9.1 ids are accepted).

## Use

```tsx
import { A2uiSurface, MessageProcessor } from "@kit/a2ui/web"; // or "@kit/a2ui/native"

const processor = new MessageProcessor({
  locale: "tr-TR",
  onMessage: (message) => sendToAgent(message), // actions and errors, as A2UI renderer_to_agent messages
  openUrl: (url) => window.open(url, "_blank", "noopener,noreferrer"), // native: Linking.openURL
});

// Feed what the agent streams: one message, an array, JSON or JSON Lines.
processor.process(chunk);

<A2uiSurface processor={processor} surfaceId="booking_1" />;
```

`processor.clientDataModel()` returns the data models of surfaces created with `sendDataModel: true`, for the transport metadata of the next request. `Markdown` (same entry points) draws the Markdown subset the Text component uses; the chat examples use it for the reply text.

## Catalog → Kit

| A2UI | Web | Native |
|---|---|---|
| Text (`body`, `caption`; Markdown) | headings / lists / code / links | the same with `Text` |
| Image (`fit`, `variant`) | `img` | `Image` |
| Icon (59 names, `svgPath`) | lucide-react | lucide-react-native, react-native-svg |
| Video, AudioPlayer | `video`, `audio` | opens the system player (no built-in player in React Native) |
| Row, Column, List (`justify`, `align`, `weight`) | flex | flex, horizontal `ScrollView` |
| Card, Tabs, Modal, Divider | `Card`, `Tabs`, `Dialog`, `Separator` | the same |
| Button (`default`, `primary`, `borderless`) | `Button` secondary / primary / ghost | the same |
| TextField (`shortText`, `longText`, `number`, `obscured`) | `Field` + `Input` / `Textarea` | the same |
| CheckBox | `Checkbox` + `Label` | the same |
| ChoicePicker (`checkbox` / `chips`, single / multiple, `filterable`) | `RadioGroup`, `Checkbox`, `ToggleGroup` | the same |
| Slider (`min`, `max`, `steps`) | `Slider` | the same |
| DateTimeInput (`enableDate`, `enableTime`) | `DatePicker` + time `Input` | `DatePicker` + time text field |

Functions: `required`, `regex` (the A2UI dialect), `length`, `numeric`, `email`, `formatString` (`${/path}`, `${relative}`, `${fn(arg:…)}`), `formatNumber`, `formatCurrency`, `formatDate` (TR35 patterns), `pluralize`, `openUrl` (only from a user action, only http/https), `and`, `or`, `not`, `@index`. `@checks` on inputs show the first failing message after the field is left; on a Button they disable it.

A missing component (still streaming) draws a skeleton; an unknown type a short note. Expression errors, unknown surfaces and duplicate ids go back to the agent as `error` messages.

## Kit catalog (`urn:kit:a2ui:catalog:v1`)

The basic catalog draws plain forms. The Kit catalog lets an agent ask for the design system itself: the same token roles, components and patterns a developer uses. It is the basic catalog plus optional Kit properties and new components, accepted by default (`catalogId: "urn:kit:a2ui:catalog:v1"`).

Give the agent the catalog in one of two forms (both from `@kit/a2ui/core`, `/web` and `/native`):

- `describeKitCatalog()`: compact text for a system prompt: tokens, every component with its properties, the accessibility rules and the patterns as JSON to copy.
- `kitCatalogJson()`: the same as data, for tool schemas.

| Layer | What the agent can use |
|---|---|
| Foundations | `gap` (none, xs … 2xl, `form`, `page`), `padding` (… `card`), `surface` (surface-1…3, neutral, brand, positive, warning, negative, info), `radius`, `border` on Row / Column; Text `style` (display … footnote, code), `tone`, `align`, `level` |
| Primitives | Icon (`size`, `tone`), Image (`ratio`), Badge, Avatar, Spinner, Progress, Skeleton, Button (every Kit variant, `size`, `icon`), Kbd, Toggle, ButtonGroup, TextField (`prefix`, `suffix`), CheckBox, Switch, ChoicePicker, Select, Combobox, Slider, DateTimeInput, Calendar, CodeInput |
| Components | Card (`title`, `description`, `footer`), Tabs, Modal, List, Alert, Accordion, Collapsible, Item, Empty, Table, KeyValue, Breadcrumb, Pagination, Carousel, ConfirmDialog, Drawer, Popover, Menu, Tooltip, Stat, Sparkline, Chart, FunnelSteps, Retention |
| Charts | Chart `kind`: bar, horizontalBar, line, area, composed, pie, donut, radar, scatter, funnel, candles; `series` (per-series `type`, `dashed`), `stacked`, `curve` (smooth, linear, step), `yAxis`, `reference`, `ohlc`, `xLabel` / `yLabel`. With FunnelSteps and Retention this covers all 14 chart cases of the Kit catalog (`KIT_CHART_CASES`) |
| Patterns | `form`, `summary`, `dashboard`, `list`, `empty`, `notice`, `dialogForm` (`KIT_PATTERNS`): complete component lists the agent copies and fills |

Token names map to role classes in `src/react/kit.ts`; nothing an agent sends becomes a raw colour or pixel value. Product apps add the renderer to Tailwind's sources (`@source "…/@kit/a2ui/src/web"` and `…/src/react`; NativeWind `content` for `src/native` and `src/react`).

### Accessibility

The catalog is built so an agent cannot draw something a screen reader or keyboard user cannot use:

- **Checked on arrival.** `checkAccessibility()` runs on every component; a problem goes back to the agent as a `VALIDATION_FAILED` error starting with `Accessibility:` (the component is still drawn, so the agent can send a fix). It reports inputs, Charts, Tables, Progress, Spinners and Modals without a name, icon-only Buttons without `@accessibility.label`, Images without `description` (`""` marks a decorative one), Tabs without titles, and pressable Items that hold another control.
- **Readable colour.** A Text or Icon `tone` that is not a measured WCAG pair on the fill it sits on (`TONES_ON_SURFACE`, taken from the token file's `pairs`) falls back to the default tone.
- **Semantics.** Heading styles are headings (level from `level`, else display 1, heading-lg 2, heading-md 3, heading-sm 4); Card titles are headings; Alert warning / negative are alerts; Progress is a progressbar with its value in words; Avatars are named by `name`; KeyValue is a description list (native: one element per pair); Stat says the direction in words.
- **Charts** are named by `title`. On web their numbers are also a table for screen readers; on native the chart's label reads them out ("Ekim: Satış 237, İade 35; …").
- **@accessibility** on any component: `label`, `description` (web `aria-describedby`, native hint), `live` (`polite` / `assertive` announces changes).
- **Forms.** A disabled Button's first failing check is its description, and a TextField checked with `email` gets the e-mail keyboard with no auto-capitalisation.

### How the catalog is built (and stays complete)

Every Kit component is described once, as data, and everything else is made from that description:

| File | Role |
|---|---|
| `src/core/kit-foundations.ts` | Token names an agent may use (gap, padding, surface, radius, text style, tone) |
| `src/core/kit-components.ts` | `KIT_COMPONENTS`: one spec per A2UI component: which Kit components it covers (`kit`), its props, the accessibility rule, the prop that names it (`named`) and a complete example surface. `KIT_EXCLUDED` lists the Kit components an agent cannot use, each with its reason (page chrome such as Sidebar, or a component the app owns such as Toast). `KIT_CHART_CASES` says how each chart case is drawn |
| `src/react/shared.tsx` | One renderer for the components that look the same on both platforms. It draws through `KitUi`, a small adapter: the Kit parts and a few platform words (Box, Txt, press, link) |
| `src/web/ui.tsx`, `src/native/ui.tsx` | The two adapters: parts from `@kit/ui` or `@kit/ui-native` |
| `src/core/kit-variants.ts` | Generated by `scripts/kit-variants.mjs` from every `cva()` in `packages/ui/src/components`: variant groups, values and defaults. Specs build their enums from it with `kv()`, renderers pick values with `kitVariant()` / `kitButton()`. `pnpm check` regenerates it |

From the specs come the prompt (`describeKitCatalog`), the data (`kitCatalogJson`), the accessibility check (the `named` prop and trigger labels), the "Catalog" story and Expo case (one surface per spec) and the tests.

**Adding a Kit component** (after it exists in `packages/ui` and `packages/ui-native`):

1. `pnpm check` fails: the coverage test lists the new file as neither in a spec's `kit` nor in `KIT_EXCLUDED`.
2. Add it to a spec's `kit` (a variant of an existing A2UI component) or write a new spec with props, `a11y`, `named` and an `example`; or put it in `KIT_EXCLUDED` with the reason.
3. Draw it: in `shared.tsx` when both platforms draw it the same way (add the parts it needs to `KIT_UI_PARTS`), else in `web/kit.tsx` and `native/kit.tsx`.
4. The tests check that the example is valid, draws the component, is accessible and is reported when the naming prop is missing. The Catalog story and the Expo case show it without further work.

A new chart case in `packages/examples/src/shared/catalog.ts` likewise fails the test until `KIT_CHART_CASES` says how an agent draws it.

**What happens on its own, and what fails until someone decides:**

| Change in Kit | Result |
|---|---|
| A new value in an existing variant group (Button `variant: "soft"`, Badge `appearance: "outline"`) | Automatic. `pnpm check` regenerates `kit-variants.ts`; the agent's catalog, the accessibility check and both renderers accept it. Commit the regenerated file |
| A new variant group on a component A2UI covers (Item `size`) | The test fails until a spec exposes it with `kv()` or `KIT_VARIANTS_NOT_EXPOSED` says why not |
| A new component file | The test fails until a spec covers it or `KIT_EXCLUDED` says why not |
| A new pattern or screen story (`apps/storybook/src/stories/patterns`, `…/screens`) | The test fails until a pattern in `KIT_PATTERNS` names it in `kit` (a complete surface an agent copies; it then shows in the Patterns story and the Expo case) or `KIT_PATTERNS_EXCLUDED` says why not |

A component, a variant group or a pattern needs a person (or an agent) once, because someone must decide what an agent may do with it and how a screen reader hears it; the tests make sure that decision is never skipped.

## App functions

Some parts of Kit are not things an agent draws but things the app does: a toast, the sidebar, the command palette, the chat box, moving to a page. For these an agent sends a **named app function**, never code: `{"@call": "showToast", "args": {"title": "Rapor hazır", "tone": "positive"}}`. The app has registered the name, its arguments are checked against a schema before it runs, and an unknown name or a wrong argument goes back to the agent as an error.

Two places start one:

| Where | When it runs | Which functions |
|---|---|---|
| A Button's `action: { "functionCall": … }` | When the user presses the button | Every registered function |
| An `AppCall` component (`{ "component": "AppCall", "call": … }`, draws nothing) | Right after the message that holds it, once per id and arguments; it runs again only when the arguments change | Only functions with `when: "immediate"` |

A function in a data binding (a Text that binds to `showToast`) never runs.

Kit's own functions (`KIT_APP_FUNCTIONS`): `showToast`, `openSidebar`, `closeSidebar`, `prefillChat` run immediately; `openCommand`, `sendChatMessage`, `navigate` only from a button, because they move the user or send something in their name. The app writes what each one does, and may add its own or change `when`:

```ts
import { createAppFunctions, describeKitCatalog, MessageProcessor } from "@kit/a2ui/core";

const appFunctions = createAppFunctions({
  showToast: ({ title, description, tone }) => toast(title, { description }),   // Kit's spec, the app's code
  navigate: { when: "immediate", run: ({ to }) => router.push(to) },             // this app lets it run at once
  highlightOrder: {                                                              // the app's own function
    description: "Highlights an order in the list.",
    args: { id: { type: "string", required: true } },
    when: "immediate",
    run: ({ id }) => setHighlighted(id),
  },
});
const processor = new MessageProcessor({ appFunctions });
const prompt = describeKitCatalog({ appFunctions: processor.getAppFunctions() }); // the agent learns what it may call
```

A new function needs a `description` (the agent reads it). An app function's `when` is `"userAction"` unless it says otherwise.

Kit parts that are reached only through app functions or stay with the app are listed in `KIT_EXCLUDED_WITHOUT_FUNCTIONS`, each with its reason (Resizable, ScrollArea, ContextMenu, HoverCard). The test fails when a Kit component is in `KIT_EXCLUDED` and neither a function nor this list names it.

The "App Functions" story and the Expo case (`/a2ui?case=AppFunctions`) run every Kit function and two of the demo app's own (`highlightOrder` at once, `addToCart` from a button) in a small store app (`A2uiDemoApp`, `useA2uiDemoAppFunctions`, `A2uiDemoAppPanel` in `@kit/examples`).

## Custom components

Pass `catalog={{ OrderTimeline: (props) => … }}` to `A2uiSurface` to add components or replace basic ones. A component gets `{ node, ctx }`: `ctx.string(node.title)`, `ctx.children(node.children)`, `ctx.run(node.action, node.id)`, `useInputValue(ctx, node.value, ctx.string)` for two-way bound inputs.

## Tests

`pnpm --filter @kit/a2ui test` covers the protocol core (messages, bindings, templates, functions, checks, actions) and the Kit catalog: every pattern is a complete, accessible surface; every component is drawn on web and native; every text tone is a measured pair; every Kit component file is covered or excluded with a reason; every chart case has a way to be drawn; every spec's example is valid and accessible, and reported when its naming prop is removed; both adapters export every part the shared renderer uses. The Storybook story `Patterns/A2UI` (Overview, Foundations, Primitives, Components, Catalog, Charts, Patterns, App Functions, Accessibility, Basic Catalog, Streaming) runs interactions and axe on each case; the Expo app shows the same cases under Bileşenler → Agent UI (`/a2ui?case=Catalog`).
