// The "Decisions" case: a checkout whose rules live in a decision graph (@kit/decisions), shared by Storybook (web)
// and the Expo app (native). The surface reads values with decide, shows the tax field with Show, and the coupon
// button sends an event with emit. The agent steps below are what an agent sends over callRendererFunction to read
// and change the graph; the inspector beside the surface shows every step, who did it, and why each value is so.
import { KIT_CATALOG_ID, type Component } from "@kit/a2ui/core";

export const DECISIONS_SURFACE = "karar";

const money = (name: string) => ({ "@call": "formatCurrency", args: { value: { "@call": "decide", args: { name } }, currency: "TRY" } });

export const CHECKOUT_GRAPH = {
  inputs: {
    tutar: { type: "number", source: "/sepet/tutar", description: "Sepet tutarı (₺)" },
    kupon: { type: "string", source: "/kupon", default: "", description: "Uygulanan kupon" },
    sehir: { type: "string", source: "/sehir", default: "ist", description: "Teslimat şehri" },
    kurumsal: { type: "boolean", source: "/kurumsal", default: false, description: "Kurumsal fatura" },
  },
  decisions: {
    indirim: {
      description: "Kupon indirimi (₺)",
      table: {
        hitPolicy: "FIRST",
        inputs: [
          { expression: "kupon", label: "Kupon" },
          { expression: "tutar", label: "Tutar" },
        ],
        outputs: [{ name: "indirim" }],
        rules: [
          { when: ['"HOSGELDIN"', ">= 200"], then: ["50"], annotation: "İlk sipariş: 200 ₺ üstüne 50 ₺" },
          { when: ['"YUZDE10"', ">= 100"], then: ["decimal(tutar * 0.1, 2)"], annotation: "100 ₺ üstüne %10" },
          { when: ["-", "-"], then: ["0"] },
        ],
      },
    },
    araToplam: { description: "Ara toplam (₺)", expression: "tutar - indirim" },
    kargo: {
      description: "Kargo ücreti (₺)",
      table: {
        hitPolicy: "FIRST",
        inputs: [
          { expression: "araToplam", label: "Ara toplam" },
          { expression: "sehir", label: "Şehir" },
        ],
        outputs: [{ name: "kargo" }],
        rules: [
          { when: [">= 750", "-"], then: ["0"], annotation: "750 ₺ üstü ücretsiz" },
          { when: ["-", '"ist", "izm"'], then: ["39.9"], annotation: "Büyükşehir" },
          { when: ["-", "-"], then: ["59.9"] },
        ],
      },
    },
    odenecek: { description: "Ödenecek (₺)", expression: "araToplam + kargo" },
    kargoMesaji: { description: "Kargo mesajı", expression: 'if kargo = 0 then "Kargo bedava." else "Kargo bedava için " + string(decimal(750 - araToplam, 2)) + " ₺ daha ekleyin."' },
    vergiGerekli: { description: "Vergi numarası gerekli", expression: "kurumsal = true" },
  },
  rules: {
    kuponUygula: {
      description: "Kullanıcı kupon girince",
      on: "kuponUygula",
      do: [
        { set: "kupon", to: "upper case(event.data.kod)" },
        {
          if: "indirim > 0",
          then: [{ call: "showToast", args: { title: '"Kupon uygulandı"', description: '"İndirim: " + string(indirim) + " ₺"', tone: '"positive"' } }],
          else: [{ call: "showToast", args: { title: '"Kupon bu sepete uymuyor"', tone: '"warning"' } }],
        },
      ],
    },
    kargoBedavaOldu: { description: "Kargo ücretsiz olunca duyur", on: "changed.kargo", when: "kargo = 0", do: [{ call: "announce", args: { text: '"Kargo bedava oldu"' } }] },
  },
  tests: [
    { name: "hoş geldin kuponu", inputs: { tutar: 300, kupon: "HOSGELDIN", sehir: "ank" }, expect: { odenecek: 309.9 } },
    { name: "ücretsiz kargo", inputs: { tutar: 800, sehir: "ist" }, expect: { kargo: 0 } },
  ],
};

const CITIES = [
  { label: "İstanbul", value: "ist" },
  { label: "İzmir", value: "izm" },
  { label: "Ankara", value: "ank" },
  { label: "Şanlıurfa", value: "sfa" },
];

const COMPONENTS: Component[] = [
  { id: "root", component: "Card", title: "Ödeme", description: "Kurallar karar motorunda; ekran onun sonucuna göre değişir.", child: "body" },
  { id: "body", component: "Column", gap: "md", children: ["rules", "amount", "city", "coupon", "corp", "tax", "sum", "ship"] },
  { id: "rules", component: "Decisions", graph: CHECKOUT_GRAPH },
  { id: "amount", component: "Slider", label: "Sepet tutarı (₺)", min: 0, max: 1500, steps: 30, value: { "@path": "/sepet/tutar" } },
  { id: "city", component: "Select", label: "Teslimat şehri", options: CITIES, value: { "@path": "/sehir" } },
  { id: "coupon", component: "Row", gap: "sm", align: "end", wrap: false, children: ["code", "apply"] },
  { id: "code", component: "TextField", label: "Kupon kodu", value: { "@path": "/kuponGirisi" }, weight: 1 },
  { id: "apply", component: "Button", variant: "outline", child: "apply_t", action: { functionCall: { "@call": "emit", args: { event: "kuponUygula", data: { kod: { "@path": "/kuponGirisi" } } } } } },
  { id: "apply_t", component: "Text", text: "Uygula" },
  { id: "corp", component: "Switch", label: "Kurumsal fatura", value: { "@path": "/kurumsal" } },
  { id: "tax", component: "Show", when: { "@call": "decide", args: { name: "vergiGerekli" } }, child: "taxNo" },
  { id: "taxNo", component: "TextField", label: "Vergi numarası", value: { "@path": "/vergiNo" } },
  {
    id: "sum",
    component: "KeyValue",
    items: [
      { label: "Ara toplam", value: money("araToplam") },
      { label: "İndirim", value: money("indirim") },
      { label: "Kargo", value: money("kargo") },
      { label: "Ödenecek", value: money("odenecek") },
    ],
    "@accessibility": { live: "polite" },
  },
  { id: "ship", component: "Text", tone: "subtle", text: { "@call": "decide", args: { name: "kargoMesaji" } }, "@accessibility": { live: "polite" } },
];

export const A2UI_DECISIONS: Record<string, unknown>[] = [
  { version: "1.0", createSurface: { surfaceId: DECISIONS_SURFACE, catalogId: KIT_CATALOG_ID, components: COMPONENTS, dataModel: { sepet: { tutar: 420 }, kupon: "", kuponGirisi: "", sehir: "ank", kurumsal: false, vergiNo: "" } } },
];

/** What the demo agent does, one button each. `revision` is the graph revision the agent last read. */
export interface DecisionAgentStep {
  id: string;
  label: string;
  /** What the step shows. */
  note: string;
  call: (revision: number) => { name: string; args: Record<string, unknown> };
}

export const DECISION_AGENT_STEPS: DecisionAgentStep[] = [
  {
    id: "campaign",
    label: "Kış kampanyası ekle",
    note: "Ajan tabloya yeni satır ve yeni test ekler; testler geçtiği için kabul edilir.",
    call: (revision) => ({
      name: "decisionsPatch",
      args: {
        baseRevision: revision,
        ops: [
          { op: "insertTableRule", decision: "indirim", index: 0, rule: { when: ['"KIS20"', ">= 500"], then: ["decimal(tutar * 0.2, 2)"], annotation: "Kış: 500 ₺ üstüne %20" } },
          { op: "setTests", module: "rules", tests: [...CHECKOUT_GRAPH.tests, { name: "kış kampanyası", inputs: { tutar: 600, kupon: "KIS20", sehir: "ist" }, expect: { odenecek: 519.9 } }] },
        ],
      },
    }),
  },
  {
    id: "threshold",
    label: "Kargo eşiğini 500 ₺ yap",
    note: "Ajan iki kararı birlikte değiştirir: tablo satırı ve mesaj. İkisi tek seferde uygulanır.",
    call: (revision) => ({
      name: "decisionsPatch",
      args: {
        baseRevision: revision,
        ops: [
          { op: "setTableRule", decision: "kargo", index: 0, rule: { when: [">= 500", "-"], then: ["0"], annotation: "500 ₺ üstü ücretsiz" } },
          { op: "setDecision", name: "kargoMesaji", value: { expression: 'if kargo = 0 then "Kargo bedava." else "Kargo bedava için " + string(decimal(500 - araToplam, 2)) + " ₺ daha ekleyin."' } },
        ],
      },
    }),
  },
  {
    id: "typo",
    label: "Hatalı ifade gönder",
    note: "Yazım hatalı ifade reddedilir; ekran eski kurallarla çalışmaya devam eder.",
    call: (revision) => ({ name: "decisionsPatch", args: { baseRevision: revision, ops: [{ op: "setDecision", name: "odenecek", value: { expression: "araToplam + kargoo" } }] } }),
  },
  {
    id: "breaksTest",
    label: "Testi bozan değişiklik",
    note: "Ajan ödenecek tutara 10 ₺ hizmet bedeli ekler; test 309,9 ₺ bekler, değişiklik uygulanmaz.",
    call: (revision) => ({ name: "decisionsPatch", args: { baseRevision: revision, ops: [{ op: "setDecision", name: "odenecek", value: { expression: "araToplam + kargo + 10" } }] } }),
  },
  {
    id: "stale",
    label: "Eski revizyonla yaz",
    note: "Ajan grafı okuduktan sonra başka biri değiştirdiyse çakışma döner; ajan yeniden okuyup dener.",
    call: (revision) => ({ name: "decisionsPatch", args: { baseRevision: revision - 1, ops: [{ op: "remove", name: "kargoMesaji" }] } }),
  },
  {
    id: "send",
    label: "Kuponu ajan uygulasın",
    note: "Ajan olay gönderir; kural çalışır, kupon yazılır, bildirim çıkar.",
    call: () => ({ name: "decisionsSend", args: { event: "kuponUygula", data: { kod: "yuzde10" } } }),
  },
  {
    id: "why",
    label: "Neden bu tutar?",
    note: "Ajan ödenecek tutarın karar ağacını ister: hangi tablo satırı seçildi, hangi değerlerle.",
    call: () => ({ name: "decisionsExplain", args: { name: "odenecek" } }),
  },
];

let calls = 0;
/** The callRendererFunction message for a step. */
export function decisionAgentMessage(step: DecisionAgentStep, revision: number): Record<string, unknown> {
  const { name, args } = step.call(revision);
  return { version: "1.0", callRendererFunction: { surfaceId: DECISIONS_SURFACE, functionCallId: `demo-${step.id}-${++calls}`, callFunction: { "@call": name, catalogId: KIT_CATALOG_ID, args } } };
}

/** A short Turkish summary of the renderer's answer, for the demo panel. */
export function summarizeAgentAnswer(answer: { value?: unknown; error?: { code: string; message: string } }): string {
  if (answer.error) return `Hata (${answer.error.code}): ${answer.error.message}`;
  const v = answer.value as Record<string, unknown> | null;
  if (v && typeof v === "object" && "ok" in v) {
    if (v.ok) return `Kabul edildi → revizyon ${String(v.revision)}`;
    if (v.conflict) return `Çakışma: graf şu an revizyon ${String(v.revision)}. Ajan yeniden okumalı.`;
    const problems = (v.problems as { path: string; message: string }[] | undefined) ?? [];
    const failures = (v.failures as { test: string; name: string; expected: unknown; actual: unknown }[] | undefined) ?? [];
    return `Reddedildi: ${[...problems.map((p) => `${p.path}: ${p.message}`), ...failures.map((f) => `test "${f.test}": ${f.name} ${JSON.stringify(f.expected)} olmalı, ${JSON.stringify(f.actual)} çıktı`)].join("; ")}`;
  }
  if (v && typeof v === "object" && "requires" in v) return `${String(v.name)} = ${JSON.stringify(v.value)} (nedeni: karar akışında bu karara dokunun)`;
  if (v && typeof v === "object" && "journal" in v) return `Çalıştı: ${(v.journal as unknown[]).length} adım (karar akışında “Adım adım”)`;
  return JSON.stringify(v);
}
