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

Props: `mode` / `defaultMode` (`"now"` | `"steps"`, default `"now"`), `onModeChange`, `defaultDensity` (`"full"` | `"compact"`; default `"full"` on web, `"compact"` on native), `className`. The model behind it (`buildFlow`, `pathThrough`, `summaryOf`, `neighbours`, `onlyPath`, `whatIf`, `counterfactuals`, `counterfactualWords`, `suggestionsFor`, `seek`, `useDecisionFlow`) is shared by both platforms, so they say the same thing.

### Reading it

The tree reads top to bottom, in rows:

1. **Ekranda dokunulan**: what the user touches, drawn as a small copy of the component with its current value (a Slider bar at 420, a switch that is off).
2. **Olay → kural**: rules started by an event ("Kullanıcı kupon girince", on `kuponUygula`).
3. **Girdiler**: inputs, with the value and where it comes from ("“Sepet tutarı (₺)” alanından").
4. **Kararlar · 1., 2. … katman**: decisions in dependency layers. A table shows its rows with ✓ on the one that matched; an expression shows itself with today's values and the result ("tutar - indirim → 420 - 42 = 378", "kurumsal = true → false = true → hayır").
5. **Ekranda sonuç**: what changes on screen (the total's rows, "Vergi numarası: gizli").
6. **Uygulamaya yaptırılan**: app functions the graph calls (`showToast()`), and rules that react to results.

Arrows run from a source to what uses it. An arrow that skips rows runs in the gap between columns, never behind a card. A dashed arrow is a guard: a rule reading a decision. A short key above the tree says this in words ("Nasıl okunur: değer akar · kural okur · seçilen yol").

Point at a card and its path lights up until the pointer leaves; nothing opens until it is picked. The tree is one tab stop: the arrow keys move from card to card as they are drawn, Home and End go to the first and last, Enter picks, Esc closes the details and puts the keyboard back on the card.

**Şu anki durum** (right now) shows the decision as it stands, with a "Şu anki karar" list beside the tree: inputs, then decisions, then the screen, each with its value and its reason in words ("Kupon “YUZDE10”, Tutar 420 → 2. satır: 100 ₺ üstüne %10"). Pick a line or a card: its path lights up (everything it depends on and everything it affects), the rest fades, and its details say "Nereden geliyor" and "Neyi etkiliyor" as buttons to walk the tree.

**Adım adım** (step by step) shows what people and the agent did, newest last. The chosen step is a sentence ("Ajan · kuponUygula olayını gönderdi") and its path as a chain: Kupon kodu → Uygula → Kullanıcı kupon girince → Uygulanan kupon boş → “YUZDE10” → Kupon indirimi 0 → 42 → … → showToast(). The same path is lit in the tree, each card with its before → after. A refused change lists its problems ("Unknown name “kargoo”"). ‹ › and the step list move through the history.

### Asking the view

The details of a picked node answer the questions people ask about a result:

- **Why this row?** "Tablonun bütün satırları (3)" opens the table read down (closed at first, since the reason and the lines below already say what it shows): each row's conditions with ✓ (kept), ✗ (failed, with today's value) and the output, the winning row marked, and the hit policy in words ("ilk uyan satır kazanır").
- **Why not the other rows?** "Neden öteki satırlar değil" names what each row above the winner needed, with the gap for a number: "750 ₺ üstü ücretsiz: Ara toplam ≥ 750 olmalı; şu an 420 (330 eksik)", "Büyükşehir: Şehir “ist” ya da “izm” olmalı; şu an “ank”". The summary shows the same lines under the decision.
- **What would change it?** "Ne değişseydi farklı olurdu" lists, for each input a person can change, the nearest value that gives another result, and the decisions it changes on the way: "Sepet tutarı (₺) 750 ya da üstü olsaydı → 0 · Ara toplam (₺) 420 → 750", "Teslimat şehri “ist” olsaydı → 39,9". A click tries it.
- **What if?** On an input, "Ya şöyle olsaydı?" offers the values its tables test (“HOSGELDIN”, “YUZDE10”; the other side of a switch), the values that take a decision further down across one of its thresholds ("750 · Ara toplam (₺) ≥ 750"), the range it can take ("Alabileceği değerler: 0–1.500, adım 50") and a field for any value. The engine evaluates the graph with that value only (`evaluate(names, { inputs })`): nothing on screen or in the journal changes. The result lists the decisions that would change, before → after, and the screen elements that would appear, hide or change; the same cards light in the tree with "● olsaydı". "Denemeyi bitir" ends it.
- **Through the graph.** A number is searched like a spreadsheet's goal seek: the view moves the input, lets the engine evaluate the graph, and stops where the result changes. So Sepet tutarı is found through Ara toplam: with no coupon 750; with the 10 % coupon Ara toplam is 0,9 × the amount, so 833,33 would do, and on a slider that moves in 50 ₺ steps the answer is 850. Only inputs a component or a rule writes are offered, only values the writing Slider (or the input's `allowed` range) can take, and "ya da üstü" is said only when larger values keep the result. A sum that moves with every step (Ödenecek) gets the jump a threshold makes, not a one-lira change.
- **Only this path.** "Yalnızca bu yolu göster" drops every card that is not on the picked node's path, so a large graph reads as the few rows that matter.
- **Less on each card.** "Kart ayrıntısı: Kısa / Ayrıntılı": short cards show only what a node is and its value; the rows, expressions and rule actions stay one click away in the details.

The details read in the order people ask: the value, why (the reason), why not the other rows, what would change it and what if, then the whole table, then where it comes from and what it affects.

On a wide view (1024 px or more, measured on the view itself, so it works in any container) the details sit in a side panel that stays in view while the tree scrolls. On a narrower one, and on a phone, a picked line opens its details right under it, and a card picked in the tree opens its details under its row. On a phone the tree is a list of rows without arrows.

### Why it looks like this

The design follows published practice for showing how a system runs:

- Overview first, zoom and filter, details on demand (Shneiderman): the tree and the summary are the overview; a picked node filters to its path; the details panel is on demand.
- Execution highlighting: the path a run took is lit on the graph, as in [n8n's execution view](https://docs.n8n.io/build/understand-workflows/understand-executions/debug-executions) and [LabVIEW's highlight execution](https://www.ni.com/docs/en-US/bundle/daqexpress/page/highlight-execution.html).
- Who sent what to whom, step by step: [Stately's inspector](https://stately.ai/docs/inspector); a trace shown as a tree and as a graph that point at each other: [Langfuse's graph view](https://langfuse.com/changelog/2025-02-14-trace-graph-view).
- The change each step made, before → after: [Redux DevTools' diff monitor](https://github.com/whetstone/redux-devtools-diff-monitor).
- Picking in one view lights the same thing in the other: [brushing and linking](https://en.wikipedia.org/wiki/Brushing_and_linking).
- Information requirements point at the decision that uses them, as in a [DMN decision requirements diagram](https://docs.redhat.com/ja/documentation/red_hat_decision_manager/7.10/html/developing_decision_services_in_red_hat_decision_manager/dmn-drd-components-ref_dmn-models).
- Stepping back through the history of values: [Vega's debugging guide](https://vega.github.io/vega-tutorials/debugging).

The second round looked at how people ask about a result:

- People ask "why P rather than Q?", and a good explanation names the difference: [Miller, Explanation in artificial intelligence: insights from the social sciences](https://arxiv.org/abs/1706.07269). Hence "Neden öteki satırlar değil" and "olmalı; şu an".
- "Why did" and "why didn't" questions, answered from the run itself; most questions developers asked were "why didn't": [the Whyline (Ko & Myers)](https://www.cs.cmu.edu/~marmalade/whyline.html).
- A formula shown with its values filled in, step by step, and its precedents and dependents: [Excel's Evaluate Formula and Trace Precedents / Dependents](https://support.microsoft.com/en-us/excel/display-the-relationships-between-formulas-and-cells). Hence "420 - 0 = 420" and "Nereden geliyor / Neyi etkiliyor".
- Edit one value and see the result change, and find the nearest change that flips it: [Google's What-If Tool](https://pair-code.github.io/what-if-tool/learn/tutorials/edit-datapoint).
- A decision instance shows the rules that matched, with the values in the cells: [Camunda Cockpit's decision instance view](https://docs.camunda.org/manual/webapps/cockpit/dmn/decision-instance-view/).
- Show a node's upstream and downstream only, to keep a large graph readable: [dbt's graph operators](https://docs.getdbt.com/reference/node-selection/graph-operators) and [lineage view](https://docs.getdbt.com/docs/collaborate/explore-projects).
- Less detail on each node until it is needed (semantic zoom, level of detail): [Pad++](https://hci.ucsd.edu/220/Pad++.pdf), [yWorks on level of detail](https://www.yworks.com/pages/level-of-detail-for-large-diagrams).
- Show the data and let people try values directly: [Bret Victor, Learnable Programming](https://worrydream.com/LearnableProgramming).

The third round looked at how to find the change, not only show it:

- Change one input until a formula reaches a value: [Excel's Goal Seek](https://support.microsoft.com/en-us/excel/use-goal-seek-to-find-the-result-you-want-by-adjusting-an-input-value). Hence `seek`: walk out, halve the gap, land on a value the input can hold.
- The smallest change that gives another outcome, the closest possible world: [Wachter, Mittelstadt & Russell, Counterfactual explanations without opening the black box](https://arxiv.org/abs/1711.00399). A few varied ones read better than one: [DiCE (Mothilal, Sharma & Tan)](https://arxiv.org/abs/1905.07697). Hence one counterfactual per input.
- Offer only changes a person can make, within the values they can enter: [Ustun, Spangher & Liu, Actionable recourse](https://arxiv.org/abs/1809.06514). Hence inputs without a writer are left out and the Slider's step decides 850.
- A change is an intervention whose effects run down the graph, so the explanation names what changes on the way: [Karimi, Schölkopf & Valera, Algorithmic recourse: from counterfactual explanations to interventions](https://arxiv.org/abs/2002.06278). Hence "Ara toplam (₺) 420 → 750".
- A rule that holds whatever else changes ("ya da üstü") reads as a sufficient condition: [Anchors (Ribeiro, Singh & Guestrin)](https://homes.cs.washington.edu/~marcotcr/aaai18.pdf).
- Say how much is missing, as a checkout says how much more gives free shipping: [Baymard on free-shipping messages](https://baymard.com/blog/avoid-banners-only-free-shipping). Hence "(330 eksik)".
- A missing answer is explained by the condition that filtered it out: [Chapman & Jagadish, Why not?](https://doi.org/10.1145/1559845.1559901).

The fourth round looked at how the view reads and is used:

- Show the answer first and put the rest behind one clear control: [NN/g on progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/). Hence the closed "Tablonun bütün satırları" and the order of the details.
- An inspector shows the details of what is selected and changes with the selection: [Apple's guidelines on panels](https://developer.apple.com/design/human-interface-guidelines/panels). Hence the side panel that stays in view; on a narrow view, under what was picked.
- Content that stays in view must not cover what has the keyboard: [WCAG 2.2, Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Hence a panel in its own column, never over the tree.
- A group of controls is one tab stop, and the arrow keys move inside it: [WAI-ARIA Authoring Practices, keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/). Hence the tree's keys, and Esc.
- Light a node's neighbours when the pointer is on it, and fade the rest rather than hide it, so the whole stays in view: [yWorks on exploring relations in a diagram](https://www.yworks.com/pages/exploring-relations-in-a-diagram).
- Name what lines mean in words next to them rather than in a separate legend, and not by colour alone: [the EU data visualisation guide on direct labelling](https://data.europa.eu/apps/data-visualisation-guide/direct-labelling). Hence the key right above the tree: each line style (plain, dashed, thick) beside its meaning in words, so it does not rest on colour.

## Standards

- OMG DMN 1.5: input data, decisions, decision tables and hit policies, FEEL (S-FEEL and the common built-ins), information requirements.
- W3C SCXML: run to completion, event names with token-prefix matching, `done.*` / `error.*` events, invoke-style calls.
- TC39 Signals proposal: glitch-free evaluation in dependency order.
- A2UI v1.0: `callRendererFunction` / `rendererFunctionResponse`, `@call`, `@path`.

## Tests

- `packages/decisions`: FEEL, tables, graph checks, the engine (races, stale calls, timers, revisions, journal causes). `pnpm --filter @kit/decisions test`.
- `packages/a2ui`: the Decisions component, `decide`, `emit`, the agent functions (`src/core/decisions.test.ts`) and the flow model (`src/react/decision-flow.test.ts`: titles, reasons, paths, steps, why-not rows with the gap, what-if, counterfactuals through derived decisions and slider steps, goal seek, thresholds, path only).
- Storybook "Patterns/A2UI/Decisions": the checkout, both flow modes, a picked path, why-not rows, a tried value that leaves the form as it is, path only, and the agent's accepted, refused and stale changes.
