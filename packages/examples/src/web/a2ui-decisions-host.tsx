"use client";

// The "Decisions" case on web: the checkout surface, the demo agent's steps, and the inspector (graph, journal, why).
import { A2uiSurface, DecisionFlow, MessageProcessor, type DecisionFlowMode, useA2ui, useSurfaceDecisions } from "@kit/a2ui/web";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Text } from "@kit/ui";
import * as React from "react";
import { A2UI_DECISIONS, decisionAgentMessage, DECISIONS_SURFACE, DECISION_AGENT_STEPS, summarizeAgentAnswer } from "../shared/a2ui-decisions-demo";

type Answer = { value?: unknown; error?: { code: string; message: string } };

export function A2uiDecisionsDemo() {
  const { connect } = useA2ui();
  const answers = React.useRef(new Map<string, Answer>());
  const processor = React.useMemo(() => {
    const p = new MessageProcessor({
      locale: "tr-TR",
      onMessage: (m) => {
        if ("rendererFunctionResponse" in m) answers.current.set(m.rendererFunctionResponse.functionCallId, m.rendererFunctionResponse);
      },
    });
    connect(p);
    p.process(A2UI_DECISIONS);
    return p;
  }, [connect]);
  React.useEffect(() => connect(processor), [processor, connect]);
  const engine = useSurfaceDecisions(processor, DECISIONS_SURFACE);
  const [last, setLast] = React.useState<{ label: string; note: string; text: string }>();
  // The agent's steps are easiest to follow step by step; the tree starts with the decision as it is now.
  const [mode, setMode] = React.useState<DecisionFlowMode>("now");

  const run = (step: (typeof DECISION_AGENT_STEPS)[number]) => {
    const message = decisionAgentMessage(step, engine?.revision ?? 0);
    processor.process(message);
    setMode("steps");
    const id = (message.callRendererFunction as { functionCallId: string }).functionCallId;
    setLast({ label: step.label, note: step.note, text: summarizeAgentAnswer(answers.current.get(id) ?? { error: { code: "NO_ANSWER", message: "Yanıt gelmedi." } }) });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <A2uiSurface processor={processor} surfaceId={DECISIONS_SURFACE} />
        <Card>
          <CardHeader>
            <CardTitle>Ajanın adımları</CardTitle>
            <CardDescription>Her düğme, ajanın gönderdiği bir callRendererFunction mesajı. Ne olduğunu aşağıdaki karar akışında görürsünüz.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div role="group" aria-label="Ajanın adımları" className="flex flex-wrap gap-2">
              {DECISION_AGENT_STEPS.map((s) => (
                <Button key={s.id} size="sm" variant="outline" onClick={() => run(s)}>
                  {s.label}
                </Button>
              ))}
            </div>
            <div aria-live="polite" className="flex flex-col gap-1">
              {last ? (
                <>
                  <Text variant="label">{last.label}</Text>
                  <Text variant="caption">{last.note}</Text>
                  <Text className="text-body-md">{last.text}</Text>
                </>
              ) : (
                <Text variant="caption">Bir adım seçin.</Text>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      <DecisionFlow processor={processor} surfaceId={DECISIONS_SURFACE} locale="tr-TR" mode={mode} onModeChange={setMode} />
    </div>
  );
}
