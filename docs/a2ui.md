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
| Primitives | Icon (`size`, `tone`), Image, Badge, Avatar, Spinner, Progress, Skeleton, Button (every Kit variant, `size`, `icon`), TextField, CheckBox, Switch, ChoicePicker, Select, Slider, DateTimeInput |
| Components | Card (`title`, `description`, `footer`), Tabs, Modal, List, Alert, Accordion, Item, Empty, Table, KeyValue, Stat, Chart (bar, line, area, pie, donut) |
| Patterns | `form`, `summary`, `dashboard`, `list`, `empty`, `notice` (`KIT_PATTERNS`): complete component lists the agent copies and fills |

Token names map to role classes in `src/react/kit.ts`; nothing an agent sends becomes a raw colour or pixel value. Product apps add the renderer to Tailwind's sources (`@source "…/@kit/a2ui/src/web"` and `…/src/react`; NativeWind `content` for `src/native` and `src/react`).

### Accessibility

The catalog is built so an agent cannot draw something a screen reader or keyboard user cannot use:

- **Checked on arrival.** `checkAccessibility()` runs on every component; a problem goes back to the agent as a `VALIDATION_FAILED` error starting with `Accessibility:` (the component is still drawn, so the agent can send a fix). It reports inputs, Charts, Tables, Progress, Spinners and Modals without a name, icon-only Buttons without `@accessibility.label`, Images without `description` (`""` marks a decorative one), Tabs without titles, and pressable Items that hold another control.
- **Readable colour.** A Text or Icon `tone` that is not a measured WCAG pair on the fill it sits on (`TONES_ON_SURFACE`, taken from the token file's `pairs`) falls back to the default tone.
- **Semantics.** Heading styles are headings (level from `level`, else display 1, heading-lg 2, heading-md 3, heading-sm 4); Card titles are headings; Alert warning / negative are alerts; Progress is a progressbar with its value in words; Avatars are named by `name`; KeyValue is a description list (native: one element per pair); Stat says the direction in words.
- **Charts** are named by `title`. On web their numbers are also a table for screen readers; on native the chart's label reads them out ("Ekim: Satış 237, İade 35; …").
- **@accessibility** on any component: `label`, `description` (web `aria-describedby`, native hint), `live` (`polite` / `assertive` announces changes).
- **Forms.** A disabled Button's first failing check is its description, and a TextField checked with `email` gets the e-mail keyboard with no auto-capitalisation.

## Custom components

Pass `catalog={{ OrderTimeline: (props) => … }}` to `A2uiSurface` to add components or replace basic ones. A component gets `{ node, ctx }`: `ctx.string(node.title)`, `ctx.children(node.children)`, `ctx.run(node.action, node.id)`, `useInputValue(ctx, node.value, ctx.string)` for two-way bound inputs.

## Tests

`pnpm --filter @kit/a2ui test` covers the protocol core (messages, bindings, templates, functions, checks, actions) and the Kit catalog: every pattern is a complete, accessible surface; every component is drawn on web and native; every text tone is a measured pair. The Storybook story `Patterns/A2UI` (Overview, Foundations, Primitives, Components, Patterns, Accessibility, Basic Catalog, Streaming) runs interactions and axe on each case; the Expo app shows the same cases under Bileşenler → Agent UI (`/a2ui?case=Components`).
