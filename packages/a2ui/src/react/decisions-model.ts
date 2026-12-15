// What the decision inspector shows, shared by web and native: live engine state, the graph in columns, journal
// entries as sentences, and the explanation tree. Drawing is per platform (web/decisions.tsx, native/decisions.tsx).
import type { Actor, DecisionEngine, Explanation, JournalEntry, LiveView, ViewNode } from "@kit/decisions";
import * as React from "react";

/** Re-renders when the engine changes; returns its live view and journal. */
export function useDecisionEngine(engine: DecisionEngine | undefined): { view: LiveView | undefined; journal: JournalEntry[]; version: number } {
  const subscribe = React.useCallback((fn: () => void) => engine?.subscribe(fn) ?? (() => {}), [engine]);
  const version = React.useSyncExternalStore(
    subscribe,
    () => engine?.version ?? -1,
    () => engine?.version ?? -1,
  );
  // version is the memo key: the engine object stays the same while its state changes.
  return React.useMemo(() => ({ view: engine?.view(), journal: engine?.journal() ?? [], version }), [engine, version]);
}

export type InspectorTab = "graph" | "journal" | "why";
export type ActorFilter = "all" | Actor;

export interface DecisionWords {
  title: string;
  revision: (n: number) => string;
  tabs: Record<InspectorTab, string>;
  kinds: Record<ViewNode["kind"], string>;
  actors: Record<ActorFilter, string>;
  empty: string;
  noJournal: string;
  needs: string;
  sets: string;
  calls: string;
  triggeredBy: string;
  lastRun: string;
  pickDecision: string;
  matched: string;
  chosen: string;
  noMatch: string;
  usedDefault: string;
  repeated: string;
  why: string;
  rule: string;
  journalLabel: string;
  actorFilter: string;
  graphLabel: string;
}

const TR: DecisionWords = {
  title: "Karar motoru",
  revision: (n) => `Revizyon ${n}`,
  tabs: { graph: "Graf", journal: "Günlük", why: "Neden?" },
  kinds: { input: "Girdi", decision: "Karar", rule: "Kural", machine: "Durum", function: "Fonksiyon" },
  actors: { all: "Tümü", agent: "Ajan", user: "Kullanıcı", app: "Uygulama", engine: "Motor" },
  empty: "Bu yüzeyde karar grafı yok.",
  noJournal: "Henüz bir şey olmadı.",
  needs: "Okur",
  sets: "Yazar",
  calls: "Çağırır",
  triggeredBy: "Tetikleyen",
  lastRun: "Son çalışmada",
  pickDecision: "Hangi değer?",
  matched: "eşleşti",
  chosen: "seçildi",
  noMatch: "Hiçbir satır eşleşmedi.",
  usedDefault: "varsayılan kullanıldı",
  repeated: "yukarıda",
  why: "Neden",
  rule: "Satır",
  journalLabel: "Karar motoru günlüğü",
  actorFilter: "Kim yaptı",
  graphLabel: "Karar grafı",
};
const EN: DecisionWords = {
  title: "Decision engine",
  revision: (n) => `Revision ${n}`,
  tabs: { graph: "Graph", journal: "Journal", why: "Why?" },
  kinds: { input: "Input", decision: "Decision", rule: "Rule", machine: "State", function: "Function" },
  actors: { all: "All", agent: "Agent", user: "User", app: "App", engine: "Engine" },
  empty: "This surface has no decision graph.",
  noJournal: "Nothing has happened yet.",
  needs: "Reads",
  sets: "Sets",
  calls: "Calls",
  triggeredBy: "Triggered by",
  lastRun: "In the last run",
  pickDecision: "Which value?",
  matched: "matched",
  chosen: "chosen",
  noMatch: "No row matched.",
  usedDefault: "default used",
  repeated: "above",
  why: "Why",
  rule: "Row",
  journalLabel: "Decision engine journal",
  actorFilter: "Who did it",
  graphLabel: "Decision graph",
};
export const decisionWords = (locale?: string): DecisionWords => (locale?.toLowerCase().startsWith("tr") ? TR : EN);

/** A value as the inspector prints it: strings quoted, so "0" and 0 differ; long values cut. */
export function formatValue(v: unknown, max = 48): string {
  if (v === undefined) return "—";
  const s = typeof v === "string" ? `"${v}"` : JSON.stringify(v);
  return s.length > max ? `${s.slice(0, max - 1)}…` : s;
}

export const ACTOR_TONE: Record<Actor, "brand" | "info" | "neutral" | "warning"> = { agent: "brand", user: "info", app: "neutral", engine: "warning" };

/** Nodes by column, inputs first; each column in a stable order. */
export function columns(view: LiveView): ViewNode[][] {
  const out: ViewNode[][] = Array.from({ length: view.layers }, () => []);
  for (const n of view.nodes) out[n.layer].push(n);
  return out.map((c) => c.sort((a, b) => a.label.localeCompare(b.label))).filter((c) => c.length);
}

/** What a node reads, sets, calls and is triggered by, as names. */
export function links(view: LiveView, id: string) {
  const from = (kind: string) => view.edges.filter((e) => e.to === id && e.kind === kind).map((e) => e.from);
  const to = (kind: string) => view.edges.filter((e) => e.from === id && e.kind === kind).map((e) => e.to.replace(/^fn:/, ""));
  return { needs: [...new Set([...from("requires"), ...from("reads")])], triggeredBy: from("triggers"), sets: to("sets"), calls: to("calls") };
}

/** One journal line as a sentence; `tone` marks problems and the agent's changes. */
export function describeEntry(e: JournalEntry, locale?: string): { text: string; tone?: "negative" | "positive" | "warning" } {
  const tr = locale?.toLowerCase().startsWith("tr");
  const data = (e.data ?? {}) as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) && v.length ? v.join(", ") : "");
  switch (e.kind) {
    case "patch": {
      const parts = [list(data.added) && `+ ${list(data.added)}`, list(data.changed) && `~ ${list(data.changed)}`, list(data.removed) && `− ${list(data.removed)}`].filter(Boolean).join(" · ");
      return { text: `${tr ? "Grafı değiştirdi" : "Changed the graph"} (${decisionWords(locale).revision(Number(data.revision)).toLocaleLowerCase(locale)})${parts ? `: ${parts}` : ""}`, tone: "positive" };
    }
    case "rejected":
      return { text: `${tr ? "Değişiklik reddedildi" : "Change rejected"}: ${e.message ?? ""}`, tone: "negative" };
    case "event":
      return { text: `${tr ? "Olay" : "Event"} ${e.name}${e.data !== undefined ? ` ${formatValue(e.data, 60)}` : ""}${e.status === "internal" ? (tr ? " (iç)" : " (internal)") : ""}` };
    case "rule":
      return { text: `${tr ? "Kural çalıştı" : "Rule ran"}: ${e.name}` };
    case "set":
      return { text: `${e.name}: ${formatValue(e.from)} → ${formatValue(e.to)}` };
    case "decision":
      return { text: `${e.name}: ${formatValue(e.from)} → ${formatValue(e.to)}${e.message ? ` (${e.message})` : ""}`, ...(e.message ? { tone: "warning" as const } : {}) };
    case "transition":
      return { text: `${e.name}: ${e.from === undefined ? (tr ? "başladı" : "started") : e.from} → ${e.to}` };
    case "call": {
      const status: Record<string, string> = tr
        ? { started: "başladı", queued: "sırada", dropped: "atlandı (biri sürüyor)", done: "bitti", error: "hata", timeout: "zaman aşımı", cancelled: "iptal (yenisi geldi)", stale: "geç geldi, yok sayıldı" }
        : { started: "started", queued: "queued", dropped: "dropped (one is running)", done: "done", error: "error", timeout: "timed out", cancelled: "cancelled (a newer one)", stale: "late result dropped" };
      const bad = e.status === "error" || e.status === "timeout";
      return { text: `${e.name}() ${status[e.status ?? ""] ?? e.status}${bad && e.message ? `: ${e.message}` : ""}`, ...(bad ? { tone: "negative" as const } : e.status === "stale" || e.status === "cancelled" ? { tone: "warning" as const } : {}) };
    }
    case "send":
      return { text: `${tr ? "Zamanlandı" : "Scheduled"}: ${e.name} (${String(data.delayMs ?? 0)} ms)` };
    case "cancel":
      return { text: `${tr ? "İptal edildi" : "Cancelled"}: ${e.name}` };
    case "error":
      return { text: `${tr ? "Hata" : "Error"} (${e.name}): ${e.message ?? ""}`, tone: "negative" };
    case "log":
      return { text: e.message ?? "", ...(e.status === "warning" ? { tone: "warning" as const } : {}) };
    case "read":
      return { text: `${tr ? "Okudu" : "Read"}: ${e.status ?? ""} ${e.name}` };
  }
}

/** Decisions to pick from in the "why" tab, dependent ones (more to explain) first. */
export function explainable(view: LiveView): string[] {
  return view.nodes.filter((n) => n.kind === "decision").sort((a, b) => b.layer - a.layer || a.label.localeCompare(b.label)).map((n) => n.id);
}

export type { Explanation };

/** A table cell result for display: ✓, ✗ or – (not evaluated / unknown). */
export const cellMark = (v: boolean | null) => (v === true ? "✓" : v === false ? "✗" : "–");

/** Time of day for a journal line. */
export const clock = (at: number, locale?: string) => new Date(at).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** The decision engine of a surface; updates when one appears (a Decisions component or the agent's first patch). */
export function useSurfaceDecisions(processor: { subscribe: (fn: () => void) => () => void; decisions: (surfaceId: string) => DecisionEngine | undefined }, surfaceId: string): DecisionEngine | undefined {
  return React.useSyncExternalStore(
    processor.subscribe,
    () => processor.decisions(surfaceId),
    () => processor.decisions(surfaceId),
  );
}
