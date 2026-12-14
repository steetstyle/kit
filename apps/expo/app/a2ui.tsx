import { A2uiGallery } from "@kit/examples/native";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

/** /a2ui — the Kit catalog for agents; ?case=Components opens one case (shared/a2ui-demo.ts). */
export default function A2ui() {
  const { case: caseName } = useLocalSearchParams<{ case?: string }>();
  const back = () => (router.canGoBack() ? router.back() : router.replace("/catalog" as Href));
  return (
    <SafeAreaView className="flex-1 bg-surface-1" edges={["top"]}>
      <A2uiGallery caseName={caseName} onCase={(c) => router.setParams({ case: c ?? "" })} onBack={back} />
    </SafeAreaView>
  );
}
