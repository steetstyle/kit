import { ASSISTANT_CASES, AssistantApp, assistantCase, type AssistantCase, type AssistantPage } from "@kit/examples/native";
import { useTheme } from "@kit/ui-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { SafeAreaView } from "react-native-safe-area-context";

/** /chat — the assistant chat in the "reading" theme. ?history=1 opens a finished conversation, ?instant=1 skips streaming, ?page=explore opens a sidebar page, ?case=Projects one of the screen cases (shared/screens.ts). */
export default function Chat() {
  const { history, instant, page, case: caseName } = useLocalSearchParams<{ history?: string; instant?: string; page?: AssistantPage; case?: string }>();
  const fromCase = caseName && caseName in ASSISTANT_CASES ? assistantCase(caseName as AssistantCase) : {};
  const { theme, setTheme } = useTheme();
  React.useEffect(() => {
    const previous = theme;
    setTheme("reading");
    return () => setTheme(previous);
    // Only on enter / leave.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <SafeAreaView className="flex-1 bg-surface-2" edges={["top", "bottom"]}>
      {/* The app reads its starting page once: a new case or page starts it again. */}
      <AssistantApp
        key={`${caseName ?? ""}:${page ?? ""}:${history ?? ""}`}
        history={history === "1" || fromCase.history} instant={instant === "1"} initialPage={page ?? fromCase.initialPage} />
    </SafeAreaView>
  );
}
