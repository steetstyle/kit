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

## Custom components

Pass `catalog={{ OrderTimeline: (props) => … }}` to `A2uiSurface` to add components or replace basic ones. A component gets `{ node, ctx }`: `ctx.string(node.title)`, `ctx.children(node.children)`, `ctx.run(node.action, node.id)`, `useInputValue(ctx, node.value, ctx.string)` for two-way bound inputs.

## Tests

`pnpm --filter @kit/a2ui test` covers the protocol core (messages, bindings, templates, functions, checks, actions). The Storybook stories `Components/A2UI` and `Pages/Assistant` and the native end-to-end cases render every catalog component and run an action round trip.
