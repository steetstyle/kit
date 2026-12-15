import { KIT_COMPONENTS } from "@kit/a2ui/core";
import { A2uiSurface, MessageProcessor, useA2ui } from "@kit/a2ui/native";
import { Button, Icon, Page, PageHeader, PageSection, PageSectionTitle, PageTitle, Text } from "@kit/ui-native";
import { ChevronLeftIcon } from "lucide-react-native";
import * as React from "react";
import { ScrollView, View } from "react-native";
import { a2uiSurfaces, A2UI_CASES, type A2uiCase } from "../../shared/a2ui-demo";
import { A2uiDemoApp, A2uiDemoAppPanel } from "./app-host";
import { A2uiDecisionsDemo } from "./decisions-host";

export interface A2uiGalleryProps {
  /** A case; empty shows the Overview (every case but Accessibility). */
  caseName?: string;
  onCase: (name: A2uiCase | undefined) => void;
  onBack: () => void;
}

function KitCase({ name }: { name: A2uiCase }) {
  return name === "Decisions" ? <A2uiDecisionsDemo /> : <SurfaceCase name={name} />;
}

function SurfaceCase({ name }: { name: A2uiCase }) {
  const [errors, setErrors] = React.useState<string[]>([]);
  const { connect } = useA2ui();
  const surfaces = React.useMemo(() => {
    const found: string[] = [];
    const list = a2uiSurfaces(name).map(([id, messages]) => {
      const p = new MessageProcessor({ locale: "tr-TR", onMessage: (m) => ("error" in m ? found.push(m.error.message) : undefined) });
      connect(p);
      p.process(messages);
      return { id, p };
    });
    queueMicrotask(() => setErrors(found));
    return list;
  }, [name, connect]);
  // Kept current with the app's functions and components while shown (connected again after a Strict Mode remount).
  React.useEffect(() => {
    const off = surfaces.map(({ p }) => connect(p));
    return () => off.forEach((f) => f());
  }, [surfaces, connect]);
  return (
    <View className="gap-8">
      {surfaces.map(({ id, p }) => (
        <View key={id} className="gap-3">
          {name === "Patterns" ? <Text className="text-label text-on-surface-subtle">{id.replace("pattern-", "")}</Text> : null}
          {name === "Catalog" ? (
            <View className="gap-0.5">
              <Text role="heading" className="text-label text-on-surface">
                {id.replace("kit-", "")}
              </Text>
              <Text className="text-caption text-on-surface-subtle">{KIT_COMPONENTS[id.replace("kit-", "")]?.description}</Text>
            </View>
          ) : null}
          <A2uiSurface processor={p} surfaceId={id} />
        </View>
      ))}
      {name === "App" ? <A2uiDemoAppPanel /> : null}
      {name === "Accessibility" ? (
        <View className="gap-2 rounded-lg border border-line p-4" role="list" aria-label="Ajana dönen hatalar">
          <Text variant="label">Ajana dönen hatalar</Text>
          {errors.map((e) => (
            <Text key={e} role="listitem">
              • {e}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** The Kit catalog for agents (A2UI), layer by layer, as Storybook's Patterns/A2UI shows it. */
export function A2uiGallery({ caseName, onCase, onBack }: A2uiGalleryProps) {
  const current = A2UI_CASES.find((c) => c === caseName);
  // The Overview keeps to the hand-made cases; Catalog and Charts are long, so they open on their own.
  const shown = current ? [current] : A2UI_CASES.filter((c) => c !== "Accessibility" && c !== "Catalog" && c !== "Charts");
  return (
    <A2uiDemoApp>
    <Page>
      <PageHeader>
        <Button variant="ghost" size="icon-sm" aria-label="Bileşenler" onPress={onBack}>
          <Icon as={ChevronLeftIcon} />
        </Button>
        <PageTitle>A2UI</PageTitle>
      </PageHeader>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6 mt-3" contentContainerClassName="gap-2 px-6">
        {[undefined, ...A2UI_CASES].map((n) => (
          <Button key={n ?? "overview"} size="sm" variant={n === current ? "primary" : "outline"} onPress={() => onCase(n)} aria-selected={n === current}>
            <Text>{n ?? "Overview"}</Text>
          </Button>
        ))}
      </ScrollView>
      {shown.map((n) => (
        <PageSection key={n}>
          <PageSectionTitle variant="label">{n}</PageSectionTitle>
          <KitCase name={n} />
        </PageSection>
      ))}
    </Page>
    </A2uiDemoApp>
  );
}
