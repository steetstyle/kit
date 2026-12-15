# Decisions: the decision engine and its flow view

`@kit/decisions` is a decision engine with no framework in it. A2UI uses it: a surface carries a decision graph, components read its values and send it events, and an agent reads and changes the graph while the screen runs. `DecisionFlow` (web and native) shows the whole thing as one picture.

Example used below: a checkout ("Ödeme") with "Sepet tutarı" (Slider), "Teslimat şehri" (Select), "Kupon kodu" (TextField) + "Uygula" (Button), "Kurumsal fatura" (Switch), a total (KeyValue) and a "Vergi numarası" field that appears only for a company invoice. Source: `packages/examples/src/shared/a2ui-decisions-demo.ts`.

## The graph

Plain JSON, so it travels in A2UI messages, can be stored and diffed, and is checked before it runs.

| Part | What it is | Example |
|---|---|---|
| `inputs` | Input data (DMN). `source` is a JSON Pointer into the surface data model; writes there update the graph. `allowed` refuses bad values. | `tutar: { type: "number", source: "/sepet/tutar", description: "Sepet tutarı (₺)" }` |
| `decisions` | A FEEL expression, a boxed context or a decision table. What a decision needs is found from its expression. | `araToplam: { expression: "tutar - indirim" }` |
| decision tables | DMN hit policies: UNIQUE, ANY, PRIORITY, FIRST, RULE ORDER, OUTPUT ORDER, COLLECT (+ SUM / MIN / MAX / COUNT). Each rule has one unary test per input and an optional `annotation`. | `indirim`: "HOSGELDIN" ≥ 200 → 50; "YUZDE10" ≥ 100 → %10; otherwise 0 |
| `rules` | Event–condition–action. `on` matches event names by token prefix (SCXML): `changed.kargo`, `done.call.bildir`, `error.*`. `do` sets inputs, sends events, starts timers and calls app functions. | `kuponUygula: { on: "kuponUygula", do: [{ set: "kupon", to: "upper case(event.data.kod)" }, { call: "showToast", … }] }` |
| `machines` | State machines (SCXML subset); the current state is a value others can read. | — |
| `tests` | Inputs and expected values. A change that breaks a test is rejected. | `{ inputs: { tutar: 309.9, kupon: "HOSGELDIN" }, expect: { odenecek: 309.9 } }` |

Every name and description is the agent's to write; give inputs and decisions a short `description` ("Kupon indirimi (₺)"). The flow view uses it as the card title.

## How it runs

- **Run to completion** (SCXML): one event is handled fully, with every rule it starts and every decision it changes, before the next one.
- **Glitch-free** (as in TC39 Signals): decisions are recomputed in dependency order, so no one ever sees a half-updated total.
- **Async calls** have a status (started, done, error, timeout, stale). A newer call of the same name makes the old answer stale, so a slow reply cannot overwrite a newer one. The result comes back as a `done.call.<name>` or `error.call.<name>` event.
- **Revisions**: every change to the graph raises the revision. A change made against an older revision is a conflict and is refused.
- **Journal**: everything that happens is one entry, with who did it (`user`, `agent`, `app`, `engine`) and `cause`, the entry that started it. A press of "Uygula" and all that follows share one cause; that is what the flow view calls a step.

## A2UI

```json
{ "id": "rules", "component": "Decisions", "graph": { "inputs": {}, "decisions": {}, "rules": {} } }
{ "id": "total", "component": "Text", "text": { "@call": "decide", "args": { "name": "odenecek" } } }
{ "id": "tax", "component": "Show", "when": { "@call": "decide", "args": { "name": "vergiGerekli" } }, "child": "taxNo" }
{ "id": "apply", "component": "Button", "action": { "functionCall": { "@call": "emit", "args": { "event": "kuponUygula", "data": { "kod": { "@path": "/kuponGirisi" } } } } } }
```

- `Decisions` draws nothing; it holds the graph. The component id names the module.
- `decide` reads a value anywhere a value goes (text, `when` of `Show`, a KeyValue row).
- `emit` sends an event, as the user, from a button or any action.
- Inputs with a `source` follow the data model: a Slider on `/sepet/tutar` changes `tutar`.

### What the agent can do

Renderer functions (A2UI `callRendererFunction`); each answers with `rendererFunctionResponse`:

| Function | Does |
|---|---|
| `decisionsDescribe` | The language: graph format, FEEL, events, effects, patch operations. |
| `decisionsInspect` | The whole graph with its revision, every value, rules, machines, pending timers and calls. |
| `decisionsPatch` | `{baseRevision, ops}`: one atomic change. Stale revision → conflict; problems or failing tests → the whole change is refused. |
| `decisionsExplain` | Why a value is what it is: the tree down to the inputs, with the table rows that matched. |
| `decisionsEvaluate` | What-if: values with some inputs replaced; nothing changes. |
| `decisionsSend` | Sends an event as the agent and runs it to completion. |
| `decisionsJournal` | What happened since a given entry. |

## The flow view: `DecisionFlow`

```tsx
import { DecisionFlow } from "@kit/a2ui/web"; // or "@kit/a2ui/native"
<DecisionFlow processor={processor} surfaceId="karar" locale="tr-TR" />
```

Props: `mode` / `defaultMode` (`"now"` | `"steps"`, default `"now"`), `onModeChange`, `className`. The model behind it (`buildFlow`, `pathThrough`, `summaryOf`, `neighbours`, `useDecisionFlow`) is shared by both platforms, so they say the same thing.

### Reading it

The tree reads top to bottom, in rows:

1. **Ekranda dokunulan**: what the user touches, drawn as a small copy of the component with its current value (a Slider bar at 420, a switch that is off).
2. **Olay → kural**: rules started by an event ("Kullanıcı kupon girince", on `kuponUygula`).
3. **Girdiler**: inputs, with the value and where it comes from ("“Sepet tutarı (₺)” alanından").
4. **Kararlar · 1., 2. … katman**: decisions in dependency layers. A table shows its rows with ✓ on the one that matched; an expression shows itself with today's values ("tutar - indirim → 420 - 42").
5. **Ekranda sonuç**: what changes on screen (the total's rows, "Vergi numarası: gizli").
6. **Uygulamaya yaptırılan**: app functions the graph calls (`showToast()`), and rules that react to results.

Arrows run from a source to what uses it. An arrow that skips rows runs in the gap between columns, never behind a card. A dashed arrow is a guard: a rule reading a decision.

**Şu anki durum** (right now) shows the decision as it stands, with a "Şu anki karar" list beside the tree: inputs, then decisions, then the screen, each with its value and its reason in words ("Kupon “YUZDE10”, Tutar 420 → 2. satır: 100 ₺ üstüne %10"). Pick a line or a card: its path lights up (everything it depends on and everything it affects), the rest fades, and its details say "Nereden geliyor" and "Neyi etkiliyor" as buttons to walk the tree.

**Adım adım** (step by step) shows what people and the agent did, newest last. The chosen step is a sentence ("Ajan · kuponUygula olayını gönderdi") and its path as a chain: Kupon kodu → Uygula → Kullanıcı kupon girince → Uygulanan kupon boş → “YUZDE10” → Kupon indirimi 0 → 42 → … → showToast(). The same path is lit in the tree, each card with its before → after. A refused change lists its problems ("Unknown name “kargoo”"). ‹ › and the step list move through the history.

On a phone the tree is a list of rows without arrows, and a picked line opens its details right under it.

### Why it looks like this

The design follows published practice for showing how a system runs:

- Overview first, zoom and filter, details on demand (Shneiderman): the tree and the summary are the overview; a picked node filters to its path; the details panel is on demand.
- Execution highlighting: the path a run took is lit on the graph, as in [n8n's execution view](https://docs.n8n.io/build/understand-workflows/understand-executions/debug-executions) and [LabVIEW's highlight execution](https://www.ni.com/docs/en-US/bundle/daqexpress/page/highlight-execution.html).
- Who sent what to whom, step by step: [Stately's inspector](https://stately.ai/docs/inspector); a trace shown as a tree and as a graph that point at each other: [Langfuse's graph view](https://langfuse.com/changelog/2025-02-14-trace-graph-view).
- The change each step made, before → after: [Redux DevTools' diff monitor](https://github.com/whetstone/redux-devtools-diff-monitor).
- Picking in one view lights the same thing in the other: [brushing and linking](https://en.wikipedia.org/wiki/Brushing_and_linking).
- Information requirements point at the decision that uses them, as in a [DMN decision requirements diagram](https://docs.redhat.com/ja/documentation/red_hat_decision_manager/7.10/html/developing_decision_services_in_red_hat_decision_manager/dmn-drd-components-ref_dmn-models).
- Stepping back through the history of values: [Vega's debugging guide](https://vega.github.io/vega-tutorials/debugging).

## Standards

- OMG DMN 1.5: input data, decisions, decision tables and hit policies, FEEL (S-FEEL and the common built-ins), information requirements.
- W3C SCXML: run to completion, event names with token-prefix matching, `done.*` / `error.*` events, invoke-style calls.
- TC39 Signals proposal: glitch-free evaluation in dependency order.
- A2UI v1.0: `callRendererFunction` / `rendererFunctionResponse`, `@call`, `@path`.

## Tests

- `packages/decisions`: FEEL, tables, graph checks, the engine (races, stale calls, timers, revisions, journal causes). `pnpm --filter @kit/decisions test`.
- `packages/a2ui`: the Decisions component, `decide`, `emit`, the agent functions (`src/core/decisions.test.ts`) and the flow model (`src/react/decision-flow.test.ts`: titles, reasons, paths, steps).
- Storybook "Patterns/A2UI/Decisions": the checkout, both flow modes, a picked path and the agent's accepted, refused and stale changes.
